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
  test("displays top-level navigation tabs and labeled Workspace button", async ({
    context,
    extensionId
  }) => {
    const popup = await openExtensionPage(context, extensionId, "popup.html")

    await expect(
      popup.locator("button.workspace-btn", { hasText: "Workspace" })
    ).toBeVisible()

    const nav = popup.locator("nav.popup-nav")
    await expect(nav.getByRole("button", { name: "Sessions" })).toHaveAttribute(
      "aria-current",
      "page"
    )

    await nav.getByRole("button", { name: "Backups" }).click()
    await expect(
      popup.locator(".empty-backups-card", { hasText: "No backups yet" })
    ).toBeVisible()

    await nav.getByRole("button", { name: "Settings" }).click()
    await expect(
      popup.locator(".settings-group .group-label", {
        hasText: "Appearance & Action"
      })
    ).toBeVisible()

    await nav.getByRole("button", { name: "Sessions" }).click()
    await expect(
      popup.locator(".new-session-button", { hasText: "Add new session" })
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

    const searchInput = popup.locator(
      'input[placeholder="Search sessions & tabs..."]'
    )
    await searchInput.fill("Design")

    await expect(
      popup.locator(".search-view .tab-item .title", { hasText: "Design Spec" })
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
      popover.getByRole("button", { name: "Pin as Main" })
    ).toBeVisible()
    await expect(
      popover.getByRole("button", { name: "Freeze Auto-Save" })
    ).toBeVisible()
    await expect(
      popover.getByRole("button", { name: "Delete Session" })
    ).toBeVisible()

    // Pin as Main from popover
    await popover.getByRole("button", { name: "Pin as Main" }).click()
    await expect(
      sessionCard.locator(".status-chip.main", { hasText: "Main" })
    ).toBeVisible()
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
    await popover.getByRole("button", { name: "Freeze Auto-Save" }).click()
    await expect(
      sessionCard.locator(".status-chip.freeze", { hasText: "Frozen" })
    ).toBeVisible()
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
})
