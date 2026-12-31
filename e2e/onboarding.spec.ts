import {
  dataUrl,
  expect,
  openExtensionPage,
  readStore,
  test,
  type BasicSessionRecord
} from "./fixtures"

interface SettingsRecord {
  theme: string
  openSessionInCurrentWindow: boolean
}

test.describe("Onboarding wizard", () => {
  test("loads with zero errors, runs live-window demo, and navigates all 5 steps", async ({
    context,
    extensionId
  }) => {
    const page = await openExtensionPage(
      context,
      extensionId,
      "tabs/onboarding.html"
    )
    const pageErrors: Error[] = []
    page.on("pageerror", (err) => pageErrors.push(err))

    await expect(
      page.getByRole("heading", { name: "A session is a live browser window" })
    ).toBeVisible()

    // Interactive demo: add tab and close/reopen window
    await expect(page.locator(".mock-session-card .mock-tab-count")).toHaveText(
      "2"
    )
    await page.getByRole("button", { name: "Open Tab" }).click()
    await expect(page.locator(".mock-session-card .mock-tab-count")).toHaveText(
      "3"
    )
    await page.getByRole("button", { name: "Close Window" }).click()
    await expect(page.locator(".mock-window-closed")).toContainText(
      "Nothing was lost"
    )
    await expect(page.locator(".mock-session-card .mock-tab-count")).toHaveText(
      "3"
    )
    await page.getByRole("button", { name: "Reopen Window" }).click()

    // Navigate forward through steps 1 -> 5
    await page.getByRole("button", { name: "Next" }).click()
    await expect(
      page.getByRole("heading", { name: /Pin Flow/i })
    ).toBeVisible()

    await page.getByRole("button", { name: "Next" }).click()
    await expect(
      page.getByRole("heading", { name: "Choose how sessions open" })
    ).toBeVisible()

    await page.getByRole("button", { name: "Next" }).click()
    await expect(
      page.getByRole("heading", { name: "Controls at a glance" })
    ).toBeVisible()

    await page.getByRole("button", { name: "Next" }).click()
    await expect(
      page.getByRole("heading", { name: "Save your first session" })
    ).toBeVisible()

    // Navigate back one step
    await page.getByRole("button", { name: "Back" }).click()
    await expect(
      page.getByRole("heading", { name: "Controls at a glance" })
    ).toBeVisible()

    expect(pageErrors).toEqual([])
  })

  test("persists live theme and Zen Mode selections from wizard steps", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const page = await openExtensionPage(
      context,
      extensionId,
      "tabs/onboarding.html"
    )

    // Go to Step 2 (Setup) and pick Dark theme
    await page.getByRole("button", { name: "Next" }).click()
    await page.getByRole("radio", { name: "Dark" }).click()

    await expect(page.locator("#theme-provider")).toHaveAttribute(
      "data-theme",
      "dark"
    )
    await expect
      .poll(async () => {
        const settings = await readStore<SettingsRecord>(
          serviceWorker,
          "settings"
        )
        return settings?.theme
      })
      .toBe("dark")

    // Go to Step 3 (Switching) and pick Zen Mode
    await page.getByRole("button", { name: "Next" }).click()
    await page.getByRole("radio", { name: /Zen Mode/i }).click()

    await expect
      .poll(async () => {
        const settings = await readStore<SettingsRecord>(
          serviceWorker,
          "settings"
        )
        return settings?.openSessionInCurrentWindow
      })
      .toBe(true)
  })

  test("saves current window as first session and marks onboarding complete", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const extraTab = await context.newPage()
    await extraTab.goto(dataUrl("Roadmap"))

    const page = await openExtensionPage(
      context,
      extensionId,
      "tabs/onboarding.html"
    )

    // Jump straight to Step 5 via stepper
    await page
      .getByRole("button", { name: "Step 5: First Session" })
      .click()

    await expect(page.locator(".summary-tabs-list")).toContainText("Roadmap")

    const nameInput = page.locator("#onboarding-session-name")
    await nameInput.fill("Deep Work")
    await page.getByRole("radio", { name: "Purple" }).click()
    await page
      .getByRole("switch", { name: "Pin as Main Session" })
      .click()

    await page.getByRole("button", { name: "Save Window & Finish" }).click()

    await expect(
      page.getByRole("heading", { name: "You're all set!" })
    ).toBeVisible()
    await expect(page.locator(".complete-step")).toContainText("Deep Work")

    await expect
      .poll(async () => {
        const basics =
          (await readStore<BasicSessionRecord[]>(
            serviceWorker,
            "basicSessions"
          )) ?? []
        return basics.find((s) => s.title === "Deep Work")
      })
      .toMatchObject({
        title: "Deep Work",
        colorCode: 4,
        main: true
      })

    await expect
      .poll(async () => {
        return await readStore<boolean>(serviceWorker, "onboardingCompleted")
      })
      .toBe(true)
  })

  test("shows popup empty-state tour button before completion and hides after", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const popup = await openExtensionPage(context, extensionId, "popup.html")

    await expect(
      popup.getByRole("button", { name: "Take the 1-min tour" })
    ).toBeVisible()

    // Settings always exposes Getting Started Guide
    await popup.locator('header.popup-header button[title="Settings"]').click()
    await expect(
      popup.getByRole("button", { name: /Getting Started Guide/i })
    ).toBeVisible()
    await popup.locator('header.popup-header button[title="Back"]').click()

    // Mark onboarding complete in storage
    await serviceWorker.evaluate(async () => {
      await chrome.storage.local.set({ onboardingCompleted: true })
    })

    await expect(
      popup.getByRole("button", { name: "Take the 1-min tour" })
    ).toHaveCount(0)
  })
})
