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

interface BackupRecord {
  id: string
  title: string
  status: string
}

test.describe("Release v1.3.0 regression checks", () => {
  test("switches all four themes, toggles Zen Mode, and resets settings to defaults", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const popup = await openExtensionPage(context, extensionId, "popup.html")
    await popup.locator('button[title="Settings"]').click()

    const themeItem = popup.locator(".settings-group .item", {
      hasText: "Theme"
    })
    const themeProvider = popup.locator("#theme-provider")

    const themeCases = [
      { label: "Dark", attr: "dark" },
      { label: "Deep Blue", attr: "deep-blue" },
      { label: "Purple", attr: "magical-purple" },
      { label: "Light", attr: "light" }
    ]

    for (const { label, attr } of themeCases) {
      await themeItem.locator(".dropdown button.value-container").click()
      await themeItem
        .locator(".dropdown .options button.option", {
          hasText: new RegExp(`^${label}$`)
        })
        .click()
      await expect(themeProvider).toHaveAttribute("data-theme", attr)
    }

    const zenSwitch = popup.getByRole("switch", { name: "Zen Mode" })
    await expect(zenSwitch).toHaveAttribute("aria-checked", "false")
    await zenSwitch.click()
    await expect(zenSwitch).toHaveAttribute("aria-checked", "true")
    await expect
      .poll(async () => {
        const settings = await readStore<SettingsRecord>(
          serviceWorker,
          "settings"
        )
        return settings?.openSessionInCurrentWindow
      })
      .toBe(true)

    await popup.locator(".reset-button").click()
    await expect(zenSwitch).toHaveAttribute("aria-checked", "false")
    await expect
      .poll(async () => {
        const settings = await readStore<SettingsRecord>(
          serviceWorker,
          "settings"
        )
        return settings?.openSessionInCurrentWindow
      })
      .toBe(false)
  })

  test("creates, restores, rejects invalid JSON upload, and deletes local backups", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const tab = await context.newPage()
    await tab.goto(dataUrl("Backup Verification Tab"))

    const popup = await openExtensionPage(context, extensionId, "popup.html")
    await popup
      .locator("button.add-as-session-button", { hasText: "Save Session" })
      .first()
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

    await popup.locator('button[title="Backups"]').click()
    await popup.locator("button.backup-btn.primary").click()

    const titleInput = popup.locator('input[name="backup-title-input"]')
    await titleInput.fill("Pre-Release Snapshot")
    await titleInput.press("Enter")

    const backupCard = popup.locator(".backup-card").first()
    await expect(backupCard.locator(".title")).toHaveText("Pre-Release Snapshot")
    await expect
      .poll(async () => {
        const backups =
          (await readStore<BackupRecord[]>(serviceWorker, "backups")) ?? []
        return backups.length
      })
      .toBe(1)

    await popup.locator("input#file-input").setInputFiles({
      name: "bad.json",
      mimeType: "application/json",
      buffer: Buffer.from('{"foo":"bar"}')
    })

    await expect(
      popup.getByText("Backup format is not correct")
    ).toBeVisible()
    await expect
      .poll(async () => {
        const backups =
          (await readStore<BackupRecord[]>(serviceWorker, "backups")) ?? []
        return backups.length
      })
      .toBe(1)

    await backupCard.locator(".load-backup").click()
    await expect(backupCard.locator(".load-backup")).toHaveText("Loaded")

    await backupCard.locator('button[title="Delete backup"]').click()
    await expect(
      popup.locator(".empty-backups-card", { hasText: "No backups yet" })
    ).toBeVisible()
  })

  test("displays v1.3.0 in About Flow and updated wallet addresses in Support Flow", async ({
    context,
    extensionId
  }) => {
    const popup = await openExtensionPage(context, extensionId, "popup.html")
    await popup.locator('button[title="Settings"]').click()

    await popup.locator("button.item.nav", { hasText: "About Flow" }).click()
    await expect(popup.locator(".about-us-view .meta-pill")).toHaveText(
      "v1.3.0"
    )

    await popup.locator('button[title="Back"]').click()
    await popup.locator("button.item.nav", { hasText: "Support Flow" }).click()

    const walletItems = popup.locator(".donation-view .settings-group").nth(1).locator(".item")
    await expect(walletItems).toHaveCount(4)

    const expectedWallets = [
      {
        name: "BNB (BSC)",
        address: "0x7b73eB5BfC2716D3551e3d5521a92Eb82F7DaC71"
      },
      {
        name: "USDT (BSC)",
        address: "0x7b73eB5BfC2716D3551e3d5521a92Eb82F7DaC71"
      },
      {
        name: "Ethereum (ETH)",
        address: "0x7b73eB5BfC2716D3551e3d5521a92Eb82F7DaC71"
      },
      {
        name: "XRP",
        address: "rPiSeByB5DyFrQio8QMvafvV1JQ1fGGkAp"
      }
    ]

    for (let i = 0; i < expectedWallets.length; i++) {
      const item = walletItems.nth(i)
      await expect(item.locator(".wallet-name-row span").first()).toHaveText(
        expectedWallets[i].name
      )
      await expect(item.locator(".wallet-preview")).toHaveAttribute(
        "title",
        expectedWallets[i].address
      )
    }

    const donationText = await popup.locator(".donation-view").textContent()
    expect(donationText).not.toContain("TON")
    expect(donationText).not.toContain("Bitcoin")
    expect(donationText).not.toContain("Litecoin")
  })

  test("loads Side Panel and legacy v1.2.8 storage data cleanly with zero uncaught errors", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    await serviceWorker.evaluate(async () => {
      const legacyId = "legacy-session-128"
      await chrome.storage.local.set({
        basicSessions: JSON.stringify([
          {
            id: legacyId,
            title: "Legacy v1.2.8 Session",
            main: false,
            colorCode: 2,
            groups: [],
            windowPos: {}
          }
        ]),
        openSessions: JSON.stringify([
          {
            isOpen: false,
            sessionId: legacyId,
            windowId: -1,
            freeze: false
          }
        ]),
        sessionsTabs: JSON.stringify([
          {
            sessionId: legacyId,
            tabs: [
              {
                id: 901,
                url: "https://example.com/legacy",
                windowId: -1,
                index: 0,
                groupId: -1,
                pinned: false,
                title: "Legacy Tab Entry",
                iconUrl: ""
              }
            ]
          }
        ]),
        settings: JSON.stringify({
          theme: "light",
          openSessionInCurrentWindow: false
        }),
        sessionsStatusId: JSON.stringify(`legacy-${Date.now()}`)
      })
    })

    const popup = await openExtensionPage(context, extensionId, "popup.html")
    const popupErrors: Error[] = []
    popup.on("pageerror", (err) => popupErrors.push(err))
    await expect(
      popup.locator(".session .title", { hasText: "Legacy v1.2.8 Session" })
    ).toBeVisible()
    expect(popupErrors).toEqual([])

    const workspace = await openExtensionPage(
      context,
      extensionId,
      "tabs/sessions.html"
    )
    const workspaceErrors: Error[] = []
    workspace.on("pageerror", (err) => workspaceErrors.push(err))
    await expect(
      workspace.locator(".tab-card .title", { hasText: "Legacy Tab Entry" })
    ).toBeVisible()
    expect(workspaceErrors).toEqual([])

    const sidepanel = await openExtensionPage(
      context,
      extensionId,
      "tabs/sidepanel.html"
    )
    const sidepanelErrors: Error[] = []
    sidepanel.on("pageerror", (err) => sidepanelErrors.push(err))
    await expect(sidepanel.locator(".side-panel")).toBeVisible()
    await expect(sidepanel.locator(".side-panel-buttons")).toBeVisible()
    expect(sidepanelErrors).toEqual([])
  })
})
