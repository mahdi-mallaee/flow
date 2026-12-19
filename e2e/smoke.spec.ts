import { expect, openExtensionPage, test } from "./fixtures"

test.describe("Smoke tests", () => {
  test("loads MV3 service worker and valid extension ID", async ({
    extensionId,
    serviceWorker
  }) => {
    expect(extensionId).toMatch(/^[a-z]{32}$/)

    const manifestVersion = await serviceWorker.evaluate(
      () => chrome.runtime.getManifest().manifest_version
    )
    expect(manifestVersion).toBe(3)
  })

  test("popup loads with zero uncaught errors", async ({
    context,
    extensionId
  }) => {
    const page = await openExtensionPage(context, extensionId, "popup.html")
    const pageErrors: Error[] = []
    page.on("pageerror", (err) => pageErrors.push(err))

    await expect(
      page.locator(".new-session-button", { hasText: "Add new session" })
    ).toBeVisible()
    expect(pageErrors).toEqual([])
  })

  test("session manager page loads with zero uncaught errors", async ({
    context,
    extensionId
  }) => {
    const page = await openExtensionPage(
      context,
      extensionId,
      "tabs/sessions.html"
    )
    const pageErrors: Error[] = []
    page.on("pageerror", (err) => pageErrors.push(err))

    await expect(
      page.locator(".sidebar .sessions-title", { hasText: "Sessions" })
    ).toBeVisible()
    await expect(
      page.locator(".no-session-selected-state", {
        hasText: "No Sessions Found"
      })
    ).toBeVisible()
    await expect(
      page.locator(".unsaved-windows-section", { hasText: "Unsaved Windows" })
    ).toBeVisible()
    expect(pageErrors).toEqual([])
  })
})
