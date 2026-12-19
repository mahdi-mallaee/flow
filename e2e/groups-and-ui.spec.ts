import { dataUrl, expect, openExtensionPage, test } from "./fixtures"

test.describe("Tab groups and Session Manager UI", () => {
  test("creates, edits, and ungroups a tab group via GroupModal and BatchActionBar", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const docsTab = await context.newPage()
    await docsTab.goto(dataUrl("Docs Tab"))
    const notesTab = await context.newPage()
    await notesTab.goto(dataUrl("Notes Tab"))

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
      sessionsPage.locator(".tab-card", { hasText: "Docs Tab" })
    ).toBeVisible()

    // Select Docs Tab and create group
    await sessionsPage.locator('button[title="Select Multiple Tabs"]').click()
    await sessionsPage.locator(".tab-card", { hasText: "Docs Tab" }).click()

    const batchBar = sessionsPage.locator(".batch-action-bar")
    await expect(batchBar).toBeVisible()
    await batchBar
      .locator('button[title="Create a tab group from selected tabs"]')
      .click()

    const groupNameInput = sessionsPage.locator("#group-name-input")
    await expect(groupNameInput).toBeVisible()
    await groupNameInput.fill("Research")
    await sessionsPage.locator('.group-modal button[title="Green"]').click()
    await sessionsPage.locator(".group-modal button.modal-btn.primary-btn").click()

    await expect(
      sessionsPage.locator(".tab-group-container .group-title", {
        hasText: "Research"
      })
    ).toBeVisible()

    await expect
      .poll(async () => {
        const groups = await serviceWorker.evaluate(() =>
          chrome.tabGroups.query({})
        )
        return groups.some((g) => g.title === "Research" && g.color === "green")
      })
      .toBe(true)

    // Edit group name and color
    await sessionsPage
      .locator('.tab-group-container button[title="Edit group"]')
      .click()
    await expect(groupNameInput).toBeVisible()
    await groupNameInput.fill("Reference")
    await sessionsPage.locator('.group-modal button[title="Purple"]').click()
    await sessionsPage.locator(".group-modal button.modal-btn.primary-btn").click()

    await expect(
      sessionsPage.locator(".tab-group-container .group-title", {
        hasText: "Reference"
      })
    ).toBeVisible()

    await expect
      .poll(async () => {
        const groups = await serviceWorker.evaluate(() =>
          chrome.tabGroups.query({})
        )
        return groups.some(
          (g) => g.title === "Reference" && g.color === "purple"
        )
      })
      .toBe(true)

    // Ungroup tabs and confirm
    await sessionsPage
      .locator('.tab-group-container button[title="Edit group"]')
      .click()
    await sessionsPage
      .locator(".group-modal button.danger-link-btn", {
        hasText: "Ungroup Tabs"
      })
      .click()
    await sessionsPage
      .locator(".group-modal button.modal-btn.confirm-btn", {
        hasText: "Ungroup Tabs"
      })
      .click()

    await expect(sessionsPage.locator(".tab-group-container")).toHaveCount(0)
    await expect
      .poll(async () => {
        const groups = await serviceWorker.evaluate(() =>
          chrome.tabGroups.query({})
        )
        return groups.length
      })
      .toBe(0)

    await expect(
      sessionsPage.locator(".tab-card .title", { hasText: "Docs Tab" })
    ).toBeVisible()
  })

  test("toggles List/Grid view and searches tabs across sessions", async ({
    context,
    extensionId
  }) => {
    const needleTab = await context.newPage()
    await needleTab.goto(dataUrl("Unique Needle Tab"))
    const otherTab = await context.newPage()
    await otherTab.goto(dataUrl("Other Tab"))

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
      sessionsPage.locator(".tab-card .title", { hasText: "Unique Needle Tab" })
    ).toBeVisible()
    await expect(
      sessionsPage.locator(".tab-card .title", { hasText: "Other Tab" })
    ).toBeVisible()

    // Toggle List / Grid view
    await sessionsPage.locator('button[title="Switch to List View"]').click()
    await expect(sessionsPage.locator(".tabs-container.list-view")).toBeVisible()

    await sessionsPage.locator('button[title="Switch to Grid View"]').click()
    await expect(sessionsPage.locator(".tabs-container.list-view")).toHaveCount(0)

    // Cross-session search
    const searchInput = sessionsPage.locator(
      'input[placeholder="Search tabs across sessions..."]'
    )
    await searchInput.fill("Needle")

    await expect(
      sessionsPage.locator(".tab-card .title", { hasText: "Unique Needle Tab" })
    ).toBeVisible()
    await expect(
      sessionsPage.locator(".tab-card .title", { hasText: "Other Tab" })
    ).toHaveCount(0)

    // Clear search
    await sessionsPage.locator('button[title="Clear search"]').click()
    await expect(
      sessionsPage.locator(".tab-card .title", { hasText: "Unique Needle Tab" })
    ).toBeVisible()
    await expect(
      sessionsPage.locator(".tab-card .title", { hasText: "Other Tab" })
    ).toBeVisible()
  })
})
