import {
  createTabInWindow,
  dataUrl,
  expect,
  openExtensionPage,
  readStore,
  test,
  type BasicSessionRecord,
  type OpenSessionRecord,
  type SessionTabsRecord
} from "./fixtures"

test.describe("Session lifecycle and sync", () => {
  test("creates, renames, toggles Main pin, and deletes a session", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const sessionsPage = await openExtensionPage(
      context,
      extensionId,
      "tabs/sessions.html"
    )

    // Create a new session from the sidebar
    await sessionsPage.locator("button.new-session-btn").click()
    const nameInput = sessionsPage.locator('input[placeholder="Session name..."]')
    await nameInput.fill("Work Session")
    await nameInput.press("Enter")

    await expect(
      sessionsPage.locator(".sidebar .session-name", {
        hasText: "Work Session"
      })
    ).toBeVisible()

    await expect
      .poll(async () => {
        const basics =
          (await readStore<BasicSessionRecord[]>(
            serviceWorker,
            "basicSessions"
          )) ?? []
        return basics.some((s) => s.title === "Work Session")
      })
      .toBe(true)

    const basicsAfterCreate =
      (await readStore<BasicSessionRecord[]>(serviceWorker, "basicSessions")) ??
      []
    const createdSession = basicsAfterCreate.find(
      (s) => s.title === "Work Session"
    )
    expect(createdSession).toBeDefined()
    const sessionId = createdSession!.id

    await expect
      .poll(async () => {
        const opens =
          (await readStore<OpenSessionRecord[]>(
            serviceWorker,
            "openSessions"
          )) ?? []
        return opens.some((s) => s.sessionId === sessionId)
      })
      .toBe(true)

    await expect
      .poll(async () => {
        const tabs =
          (await readStore<SessionTabsRecord[]>(
            serviceWorker,
            "sessionsTabs"
          )) ?? []
        return tabs.some((s) => s.sessionId === sessionId)
      })
      .toBe(true)

    // Rename session
    await sessionsPage.locator('button[title="Rename session"]').click()
    const renameInput = sessionsPage.locator(".inline-title-editor input")
    await renameInput.fill("Renamed Work")
    await renameInput.press("Enter")

    await expect(
      sessionsPage.locator(".sidebar .session-name", {
        hasText: "Renamed Work"
      })
    ).toBeVisible()
    await expect
      .poll(async () => {
        const basics =
          (await readStore<BasicSessionRecord[]>(
            serviceWorker,
            "basicSessions"
          )) ?? []
        return basics.find((s) => s.id === sessionId)?.title
      })
      .toBe("Renamed Work")

    // Toggle Main pin on and off
    await sessionsPage.locator('button[title="Pin as Main Session"]').click()
    await expect
      .poll(async () => {
        const basics =
          (await readStore<BasicSessionRecord[]>(
            serviceWorker,
            "basicSessions"
          )) ?? []
        return basics.find((s) => s.id === sessionId)?.main
      })
      .toBe(true)

    await sessionsPage.locator('button[title="Unpin Main Session"]').click()
    await expect
      .poll(async () => {
        const basics =
          (await readStore<BasicSessionRecord[]>(
            serviceWorker,
            "basicSessions"
          )) ?? []
        return basics.find((s) => s.id === sessionId)?.main
      })
      .toBe(false)

    // Delete session via toolbar and confirmation modal
    await sessionsPage
      .locator('.toolbar-container button[title="Delete Session"]')
      .click()
    await sessionsPage.locator(".delete-modal button.modal-btn.danger").click()

    await expect(
      sessionsPage.locator(".sidebar .session-name", {
        hasText: "Renamed Work"
      })
    ).toHaveCount(0)
    await expect
      .poll(async () => {
        const basics =
          (await readStore<BasicSessionRecord[]>(
            serviceWorker,
            "basicSessions"
          )) ?? []
        return basics.some((s) => s.id === sessionId)
      })
      .toBe(false)
  })

  test("saves unsaved window, tracks live tabs, and respects Freeze/Unfreeze", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const tabA = await context.newPage()
    await tabA.goto(dataUrl("Alpha Page"))
    const tabB = await context.newPage()
    await tabB.goto(dataUrl("Beta Page"))

    const sessionsPage = await openExtensionPage(
      context,
      extensionId,
      "tabs/sessions.html"
    )

    const saveBtn = sessionsPage
      .locator('button[title="Save as Session"]')
      .first()
    await expect(saveBtn).toBeVisible()
    await saveBtn.click()

    await expect(
      sessionsPage.locator(".tab-card .title", { hasText: "Alpha Page" })
    ).toBeVisible()
    await expect(
      sessionsPage.locator(".tab-card .title", { hasText: "Beta Page" })
    ).toBeVisible()

    const opens =
      (await readStore<OpenSessionRecord[]>(serviceWorker, "openSessions")) ??
      []
    expect(opens.length).toBe(1)
    expect(opens[0].isOpen).toBe(true)
    const { sessionId, windowId } = opens[0]

    await expect(sessionsPage.locator(".unsaved-window")).toHaveCount(0)
    await expect
      .poll(async () => {
        const unsaved =
          (await readStore<unknown[]>(serviceWorker, "unsavedWindows")) ?? []
        return unsaved.length
      })
      .toBe(0)

    await expect
      .poll(async () => {
        const allTabs =
          (await readStore<SessionTabsRecord[]>(
            serviceWorker,
            "sessionsTabs"
          )) ?? []
        const titles =
          allTabs.find((s) => s.sessionId === sessionId)?.tabs.map((t) => t.title) ??
          []
        return titles.includes("Alpha Page") && titles.includes("Beta Page")
      })
      .toBe(true)

    // Freeze session
    const freezeBtn = sessionsPage.locator(
      'button[title="Freeze Session (Prevent auto-updates)"]'
    )
    await freezeBtn.click()

    const unfreezeBtn = sessionsPage.locator(
      'button[title="Unfreeze Session (Auto-updates enabled)"]'
    )
    await expect(unfreezeBtn).toContainText("Frozen")

    await expect
      .poll(async () => {
        const currentOpens =
          (await readStore<OpenSessionRecord[]>(
            serviceWorker,
            "openSessions"
          )) ?? []
        return currentOpens.find((s) => s.sessionId === sessionId)?.freeze
      })
      .toBe(true)

    // Add a tab while frozen — stored tabs must NOT include it
    await createTabInWindow(serviceWorker, windowId, dataUrl("Gamma Frozen Tab"))
    await sessionsPage.waitForTimeout(800)

    const frozenTabsStore =
      (await readStore<SessionTabsRecord[]>(serviceWorker, "sessionsTabs")) ?? []
    const frozenTitles =
      frozenTabsStore
        .find((s) => s.sessionId === sessionId)
        ?.tabs.map((t) => t.title) ?? []
    expect(frozenTitles).not.toContain("Gamma Frozen Tab")

    // Unfreeze — stored tabs and UI should sync Gamma Frozen Tab
    await unfreezeBtn.click()

    await expect
      .poll(async () => {
        const allTabs =
          (await readStore<SessionTabsRecord[]>(
            serviceWorker,
            "sessionsTabs"
          )) ?? []
        const titles =
          allTabs.find((s) => s.sessionId === sessionId)?.tabs.map((t) => t.title) ??
          []
        return titles.includes("Gamma Frozen Tab")
      })
      .toBe(true)

    await expect(
      sessionsPage.locator(".tab-card .title", { hasText: "Gamma Frozen Tab" })
    ).toBeVisible()
  })

  test("restores the last active tab unless a specific tab was requested", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const manager = await openExtensionPage(
      context,
      extensionId,
      "tabs/sessions.html"
    )
    const urls = ["Left", "Middle", "Right"].map((title) => dataUrl(title))
    const windowId = await serviceWorker.evaluate(async (url) => {
      const win = await chrome.windows.create({ url })
      return win.id
    }, urls)
    expect(windowId).toBeDefined()

    await manager.evaluate(
      (id) =>
        chrome.runtime.sendMessage({
          message: "create-session",
          payload: { windowId: id, title: "Active tab" }
        }),
      windowId
    )
    const opens = await readStore<OpenSessionRecord[]>(
      serviceWorker,
      "openSessions"
    )
    const saved = opens?.find((session) => session.windowId === windowId)
    expect(saved).toBeDefined()
    const sessionId = saved!.sessionId

    // Only switch tabs, without navigating or changing their titles.
    await serviceWorker.evaluate(async (id) => {
      const tabs = await chrome.tabs.query({ windowId: id })
      await chrome.tabs.update(tabs[1].id!, { active: true })
    }, windowId)
    await expect
      .poll(async () => {
        const all = await readStore<SessionTabsRecord[]>(
          serviceWorker,
          "sessionsTabs"
        )
        return all
          ?.find((s) => s.sessionId === sessionId)
          ?.tabs.filter((t) => t.active)
          .map((t) => t.url)
      })
      .toEqual([urls[1]])

    const reopen = async (id: number, index?: number) => {
      await serviceWorker.evaluate((win) => chrome.windows.remove(win), id)
      await expect
        .poll(async () => {
          const state = await readStore<OpenSessionRecord[]>(
            serviceWorker,
            "openSessions"
          )
          return state?.find((s) => s.sessionId === sessionId)?.isOpen
        })
        .toBe(false)
      return manager.evaluate(
        (payload) =>
          chrome.runtime.sendMessage({ message: "open-session", payload }),
        { sessionId, exludedTabIndex: index }
      )
    }
    const checkActiveTab = async (id: number, expectedUrl: string) => {
      const active = await serviceWorker.evaluate(async (win) => {
        const [tab] = await chrome.tabs.query({ windowId: win, active: true })
        return { id: tab.id, url: tab.pendingUrl || tab.url }
      }, id)
      expect(active.url).toBe(expectedUrl)
      const opened = await readStore<{ id: number; discarded: boolean }[]>(
        serviceWorker,
        "openedTabs"
      )
      expect(opened?.find((tab) => tab.id === active.id)?.discarded).toBe(true)
    }

    const reopened = await reopen(windowId!)
    await checkActiveTab(reopened, urls[1])
    const requested = await reopen(reopened, 0)
    await checkActiveTab(requested, urls[0])
  })

  test("coalesces rapid tab creation and closing without ghost tabs", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const sessionsPage = await openExtensionPage(
      context,
      extensionId,
      "tabs/sessions.html"
    )

    const saveBtn = sessionsPage
      .locator('button[title="Save as Session"]')
      .first()
    await expect(saveBtn).toBeVisible()
    await saveBtn.click()

    await expect
      .poll(async () => {
        const opens =
          (await readStore<OpenSessionRecord[]>(
            serviceWorker,
            "openSessions"
          )) ?? []
        return opens.length
      })
      .toBe(1)

    const opens =
      (await readStore<OpenSessionRecord[]>(serviceWorker, "openSessions")) ??
      []
    const { sessionId, windowId } = opens[0]

    const urls = Array.from({ length: 6 }, (_, i) =>
      dataUrl(`Rapid Tab ${i + 1}`)
    )

    const createdTabIds = await serviceWorker.evaluate(
      async ({ winId, tabUrls }) => {
        const created = await Promise.all(
          tabUrls.map((url) =>
            chrome.tabs.create({ windowId: winId, url, active: false })
          )
        )
        return created
          .map((t) => t.id)
          .filter((id): id is number => id !== undefined)
      },
      { winId: windowId, tabUrls: urls }
    )
    expect(createdTabIds).toHaveLength(6)

    // Wait for all 6 rapid tabs to be captured in storage
    await expect
      .poll(async () => {
        const allTabs =
          (await readStore<SessionTabsRecord[]>(
            serviceWorker,
            "sessionsTabs"
          )) ?? []
        const sessionTabs =
          allTabs.find((s) => s.sessionId === sessionId)?.tabs ?? []
        return urls.every((url) =>
          sessionTabs.some((t) => t.url === url)
        )
      })
      .toBe(true)

    // Rapidly close the first 4 tabs in parallel
    const toCloseIds = createdTabIds.slice(0, 4)
    const closedUrls = urls.slice(0, 4)
    const remainingUrls = urls.slice(4)

    await serviceWorker.evaluate(async (ids) => {
      await Promise.all(ids.map((id) => chrome.tabs.remove(id)))
    }, toCloseIds)

    await expect
      .poll(async () => {
        const allTabs =
          (await readStore<SessionTabsRecord[]>(
            serviceWorker,
            "sessionsTabs"
          )) ?? []
        const sessionTabs =
          allTabs.find((s) => s.sessionId === sessionId)?.tabs ?? []
        const noGhosts = closedUrls.every(
          (url) => !sessionTabs.some((t) => t.url === url)
        )
        const keptRemaining = remainingUrls.every((url) =>
          sessionTabs.some((t) => t.url === url)
        )
        return noGhosts && keptRemaining
      })
      .toBe(true)
  })

  test("removes the last tab from a closed session and clears stale windowId", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const sessionsPage = await openExtensionPage(
      context,
      extensionId,
      "tabs/sessions.html"
    )

    await sessionsPage.locator("button.new-session-btn").click()
    const nameInput = sessionsPage.locator('input[placeholder="Session name..."]')
    await nameInput.fill("Temp Closed")
    await nameInput.press("Enter")

    await expect(
      sessionsPage.locator(".sidebar .session-name", {
        hasText: "Temp Closed"
      })
    ).toBeVisible()

    await sessionsPage.bringToFront()
    const closeWindowBtn = sessionsPage.locator(
      'button[title="Close Session Window"]'
    )
    await expect(closeWindowBtn).toBeVisible()
    await closeWindowBtn.click()

    const confirmDialog = sessionsPage.locator("dialog.confirm-dialog[open]")
    await expect(confirmDialog).toBeVisible()
    await expect(confirmDialog).toContainText("Close Window")
    await confirmDialog.getByRole("button", { name: "Cancel" }).click()
    await expect(confirmDialog).toHaveCount(0)
    await expect(closeWindowBtn).toBeVisible()

    await closeWindowBtn.click()
    await expect(confirmDialog).toBeVisible()
    await confirmDialog.getByRole("button", { name: "Close Window" }).click()
    await expect(confirmDialog).toHaveCount(0)

    const basics =
      (await readStore<BasicSessionRecord[]>(serviceWorker, "basicSessions")) ??
      []
    const target = basics.find((s) => s.title === "Temp Closed")
    expect(target).toBeDefined()
    const sessionId = target!.id

    await expect
      .poll(async () => {
        const opens =
          (await readStore<OpenSessionRecord[]>(
            serviceWorker,
            "openSessions"
          )) ?? []
        const entry = opens.find((o) => o.sessionId === sessionId)
        return entry ? { isOpen: entry.isOpen, windowId: entry.windowId } : null
      })
      .toEqual({ isOpen: false, windowId: -1 })

    const tabCard = sessionsPage.locator(".tab-card").first()
    await expect(tabCard).toBeVisible()
    await tabCard.hover()
    await tabCard.locator('button[title="Remove Tab"]').click()

    await expect
      .poll(async () => {
        const allTabs =
          (await readStore<SessionTabsRecord[]>(
            serviceWorker,
            "sessionsTabs"
          )) ?? []
        return allTabs.find((s) => s.sessionId === sessionId)?.tabs.length ?? -1
      })
      .toBe(0)

    await expect(
      sessionsPage.locator(".empty-tabs-state", {
        hasText: "This session has no tabs"
      })
    ).toBeVisible()
  })
})
