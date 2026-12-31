import {
  dataUrl,
  expect,
  openExtensionPage,
  readStore,
  test,
  type BasicSessionRecord,
  type OpenSessionRecord
} from "./fixtures"

test.describe("Popup UX and discoverability", () => {
  test("displays compact single-row header with Workspace, Backups, and Settings", async ({
    context,
    extensionId
  }) => {
    const popup = await openExtensionPage(context, extensionId, "popup.html")

    const header = popup.locator("header.popup-header")
    await expect(
      header.locator("button.workspace-btn", { hasText: "Workspace" })
    ).toBeVisible()

    await header.locator('button[title="Backups"]').click()
    await expect(
      popup.locator(".empty-backups-card", { hasText: "No backups yet" })
    ).toBeVisible()
    await header.locator('button[title="Back"]').click()

    await header.locator('button[title="Settings"]').click()
    await expect(
      popup.locator(".settings-group .group-label", {
        hasText: "Appearance & Action"
      })
    ).toBeVisible()
    await header.locator('button[title="Back"]').click()

    await expect(
      popup.locator(".new-session-button", { hasText: "New" })
    ).toBeVisible()
  })

  test("shows human-readable unsaved window card and saves in one click", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const tab = await context.newPage()
    await tab.goto(dataUrl("Sprint Board"))

    const popup = await openExtensionPage(context, extensionId, "popup.html")

    const unsavedCard = popup.locator(".unsaved-window").first()
    await expect(unsavedCard).toBeVisible()
    await expect(unsavedCard).toContainText("Current Window")
    await expect(unsavedCard).toContainText("Sprint Board")

    await unsavedCard
      .locator("button.add-as-session-button", { hasText: "Save Session" })
      .click()

    await expect
      .poll(async () => {
        const basics =
          (await readStore<BasicSessionRecord[]>(
            serviceWorker,
            "basicSessions"
          )) ?? []
        return basics.length
      })
      .toBe(1)

    await expect(popup.locator(".session .session-container")).toHaveCount(1)
    await expect(popup.locator(".unsaved-window")).toHaveCount(0)
    await expect(popup.locator(".unsaved-windows-container")).toHaveCount(0)

    await expect
      .poll(async () => {
        const unsaved =
          (await readStore<unknown[]>(serviceWorker, "unsavedWindows")) ?? []
        return unsaved.length
      })
      .toBe(0)

    await expect
      .poll(async () => {
        const opens =
          (await readStore<OpenSessionRecord[]>(
            serviceWorker,
            "openSessions"
          )) ?? []
        return opens[0]?.isOpen
      })
      .toBe(true)
  })

  test("filters sessions and tabs via always-visible quick search", async ({
    context,
    extensionId
  }) => {
    const tabA = await context.newPage()
    await tabA.goto(dataUrl("Design Spec"))
    const tabB = await context.newPage()
    await tabB.goto(dataUrl("Budget Sheet"))

    const popup = await openExtensionPage(context, extensionId, "popup.html")

    await popup
      .locator("button.add-as-session-button", { hasText: "Save Session" })
      .first()
      .click()

    await expect(popup.locator(".session .session-container")).toHaveCount(1)
    const renameInput = popup.locator(".edit-title-input")
    await expect(renameInput).toBeVisible()
    await renameInput.press("Escape")

    const searchInput = popup.locator(
      'input[placeholder="Search sessions & tabs..."]'
    )
    await searchInput.fill("Design")

    await expect(
      popup.locator(".search-view .tab-item .title", { hasText: "Design Spec" })
    ).toBeVisible()
    await expect(
      popup.locator(".search-view .search-highlight", { hasText: "Design" }).first()
    ).toBeVisible()
    await expect(
      popup.locator(".search-view .tab-item .title", {
        hasText: "Budget Sheet"
      })
    ).toHaveCount(0)

    await popup.locator('button[title="Clear search"]').click()
    await expect(popup.locator(".session .session-container")).toHaveCount(1)
  })

  test("opens labeled SessionCard popover menu to pin Main and freeze auto-save", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const tab = await context.newPage()
    await tab.goto(dataUrl("Release Notes"))

    const popup = await openExtensionPage(context, extensionId, "popup.html")

    await popup
      .locator("button.add-as-session-button", { hasText: "Save Session" })
      .first()
      .click()

    const sessionCard = popup.locator(".session").first()
    await expect(sessionCard).toBeVisible()

    // Open labeled popover menu
    await sessionCard.locator('button[title="Session actions"]').click()
    const popover = sessionCard.locator(".session-action-popover")
    await expect(popover).toBeVisible()
    await expect(popover.getByRole("button", { name: "Rename" })).toBeVisible()
    await expect(
      popover.getByRole("button", { name: /Pin as Main/ })
    ).toBeVisible()
    await expect(popover).toContainText("Auto-opens on browser startup")
    await expect(
      popover.getByRole("button", { name: /Freeze Auto-Save/ })
    ).toBeVisible()
    await expect(popover).toContainText("Lock saved tabs from changes")
    await expect(
      popover.getByRole("button", { name: "Delete Session" })
    ).toBeVisible()

    // Pin as Main from popover
    await popover.getByRole("button", { name: /Pin as Main/ }).click()
    await expect(sessionCard.locator(".status-chip.main")).toBeVisible()
    await expect
      .poll(async () => {
        const basics =
          (await readStore<BasicSessionRecord[]>(
            serviceWorker,
            "basicSessions"
          )) ?? []
        return basics[0]?.main
      })
      .toBe(true)

    // Re-open popover and Freeze Auto-Save
    await sessionCard.locator('button[title="Session actions"]').click()
    await expect(popover).toBeVisible()
    await popover.getByRole("button", { name: /Freeze Auto-Save/ }).click()
    await expect(sessionCard.locator(".status-chip.freeze")).toBeVisible()
    await expect
      .poll(async () => {
        const opens =
          (await readStore<OpenSessionRecord[]>(
            serviceWorker,
            "openSessions"
          )) ?? []
        return opens[0]?.freeze
      })
      .toBe(true)
  })

  test("reorders saved sessions via drag handle and persists order", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const popup = await openExtensionPage(context, extensionId, "popup.html")

    // Create two sessions via popup UI
    for (const title of ["First Session", "Second Session"]) {
      await popup.locator("button.new-session-button").click()
      const input = popup.locator('input[name="session-title-input"]')
      await input.fill(title)
      await input.press("Enter")
      await expect(
        popup.locator(".session .title", { hasText: title })
      ).toBeVisible()
    }

    await expect
      .poll(async () => {
        const basics =
          (await readStore<BasicSessionRecord[]>(
            serviceWorker,
            "basicSessions"
          )) ?? []
        return basics.map((s) => s.title)
      })
      .toEqual(["Second Session", "First Session"])

    await popup.bringToFront()
    await expect(popup.locator(".status-chip.open")).toHaveCount(2)
    await popup.waitForTimeout(250)

    const firstHandle = popup.locator(".session").nth(0).locator(".drag-handle")
    const secondCard = popup.locator(".session").nth(1)

    const startBox = await firstHandle.boundingBox()
    const targetBox = await secondCard.boundingBox()
    expect(startBox).not.toBeNull()
    expect(targetBox).not.toBeNull()

    await popup.mouse.move(
      startBox!.x + startBox!.width / 2,
      startBox!.y + startBox!.height / 2
    )
    await popup.mouse.down()
    await popup.mouse.move(
      startBox!.x + startBox!.width / 2,
      targetBox!.y + targetBox!.height + 8,
      { steps: 12 }
    )
    await popup.mouse.up()

    await expect
      .poll(async () => {
        return await popup.locator(".session .title").allTextContents()
      })
      .toEqual(["First Session", "Second Session"])

    await expect
      .poll(async () => {
        const basics =
          (await readStore<BasicSessionRecord[]>(
            serviceWorker,
            "basicSessions"
          )) ?? []
        return basics.map((s) => s.title)
      })
      .toEqual(["First Session", "Second Session"])
  })

  test("deep-links Workspace directly to a specific session", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const popup = await openExtensionPage(context, extensionId, "popup.html")

    // Create two sessions
    for (const title of ["Alpha Space", "Beta Space"]) {
      await popup.locator("button.new-session-button").click()
      const input = popup.locator('input[name="session-title-input"]')
      await input.fill(title)
      await input.press("Enter")
      await expect(
        popup.locator(".session .title", { hasText: title })
      ).toBeVisible()
    }

    const basics =
      (await readStore<BasicSessionRecord[]>(serviceWorker, "basicSessions")) ??
      []
    const alphaSession = basics.find((s) => s.title === "Alpha Space")
    expect(alphaSession).toBeDefined()

    const workspacePage = await openExtensionPage(
      context,
      extensionId,
      `tabs/sessions.html?sessionId=${encodeURIComponent(alphaSession!.id)}`
    )
    await expect(
      workspacePage.locator(".toolbar-container .session-title")
    ).toHaveText("Alpha Space")
  })

  test("closes an open session window from the SessionCard popover", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const popup = await openExtensionPage(context, extensionId, "popup.html")

    await popup.locator("button.new-session-button").click()
    const input = popup.locator('input[name="session-title-input"]')
    await input.fill("Closable Space")
    await input.press("Enter")

    const sessionCard = popup.locator(".session").first()
    await expect(
      sessionCard.locator(".title", { hasText: "Closable Space" })
    ).toBeVisible()

    await popup.bringToFront()
    await expect(sessionCard.locator(".status-chip.open")).toBeVisible()

    await sessionCard.locator('button[title="Session actions"]').click()
    const popover = sessionCard.locator(".session-action-popover")
    await expect(popover).toBeVisible()

    const closeWindowBtn = popover.getByRole("button", { name: "Close Window" })
    await expect(closeWindowBtn).toBeVisible()
    await closeWindowBtn.click()

    const confirmDialog = popup.locator("dialog.confirm-dialog[open]")
    await expect(confirmDialog).toBeVisible()
    await expect(confirmDialog).toContainText("Close Window")
    await confirmDialog.getByRole("button", { name: "Cancel" }).click()
    await expect(confirmDialog).toHaveCount(0)
    await expect(sessionCard.locator(".status-chip.open")).toBeVisible()

    // Re-open popover and confirm close
    await sessionCard.locator('button[title="Session actions"]').click()
    await expect(popover).toBeVisible()
    await closeWindowBtn.click()
    await expect(confirmDialog).toBeVisible()
    await confirmDialog.getByRole("button", { name: "Close Window" }).click()
    await expect(confirmDialog).toHaveCount(0)

    await expect
      .poll(async () => {
        const basics =
          (await readStore<BasicSessionRecord[]>(
            serviceWorker,
            "basicSessions"
          )) ?? []
        const opens =
          (await readStore<OpenSessionRecord[]>(
            serviceWorker,
            "openSessions"
          )) ?? []
        const target = basics.find((s) => s.title === "Closable Space")
        if (!target) return null
        return opens.find((o) => o.sessionId === target.id)?.isOpen ?? false
      })
      .toBe(false)

    await expect(sessionCard.locator(".status-chip.open")).toHaveCount(0)
  })
})
