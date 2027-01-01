import {
  test as base,
  chromium,
  type BrowserContext,
  type Page,
  type Worker
} from "@playwright/test"
import fs from "fs"
import path from "path"

export interface BasicSessionRecord {
  id: string
  title: string
  main: boolean
  colorCode: number
  groups: {
    id: number
    title: string
    color: string
    collapsed: boolean
  }[]
  windowPos: {
    width?: number
    height?: number
    top?: number
    left?: number
  }
}

export interface OpenSessionRecord {
  isOpen: boolean
  sessionId: string
  windowId: number
  freeze: boolean
}

export interface TabRecord {
  id: number
  url: string
  active?: boolean
  windowId: number
  index: number
  groupId: number
  pinned: boolean
  title: string
  iconUrl: string
}

export interface SessionTabsRecord {
  sessionId: string
  tabs: TabRecord[]
}

const extensionPath = path.resolve(__dirname, "../build/chrome-mv3-prod")
const LANDING_PAGE_PREFIX = "https://flow-extension.pages.dev"

type ExtensionFixtures = {
  context: BrowserContext
  serviceWorker: Worker
  extensionId: string
}

export const test = base.extend<ExtensionFixtures>({
  context: async ({ headless }, use) => {
    const manifestPath = path.join(extensionPath, "manifest.json")
    if (!fs.existsSync(manifestPath)) {
      throw new Error(
        `Built extension not found at "${extensionPath}". Run "pnpm build" before running E2E tests.`
      )
    }

    const context = await chromium.launchPersistentContext("", {
      channel: "chromium",
      headless,
      args: [
        `--disable-extensions-except=${extensionPath}`,
        `--load-extension=${extensionPath}`
      ]
    })

    await use(context)
    await context.close()
  },

  serviceWorker: async ({ context }, use) => {
    let [sw] = context.serviceWorkers()
    if (!sw) {
      sw = await context.waitForEvent("serviceworker")
    }

    // Close the auto-opened install tab (onboarding or legacy landing page) if
    // another tab exists so it does not interfere with test setup.
    await sw.evaluate(async (prefix) => {
      const tabs = await chrome.tabs.query({})
      if (tabs.length <= 1) return
      const installTabs = tabs.filter((t) => {
        const url = t.pendingUrl || t.url || ""
        return url.startsWith(prefix) || url.includes("/tabs/onboarding.html")
      })
      const remaining = tabs.length - installTabs.length
      if (installTabs.length > 0 && remaining >= 1) {
        await chrome.tabs.remove(
          installTabs.map((t) => t.id).filter((id): id is number => id != null)
        )
      }
    }, LANDING_PAGE_PREFIX)

    await use(sw)
  },

  extensionId: async ({ serviceWorker }, use) => {
    const extensionId = serviceWorker.url().split("/")[2]
    await use(extensionId)
  }
})

export const expect = test.expect

export const readStore = async <T>(
  serviceWorker: Worker,
  key: string
): Promise<T | undefined> => {
  const raw = await serviceWorker.evaluate(async (k) => {
    const result = await chrome.storage.local.get(k)
    return result[k]
  }, key)

  if (raw === undefined || raw === null) return undefined
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as T
    } catch {
      return raw as T
    }
  }
  return raw as T
}

export const openExtensionPage = async (
  context: BrowserContext,
  extensionId: string,
  pagePath: string
): Promise<Page> => {
  const page = await context.newPage()
  await page.goto(`chrome-extension://${extensionId}/${pagePath}`, {
    waitUntil: "domcontentloaded"
  })
  return page
}

export const dataUrl = (title: string, body?: string): string => {
  const html = `<!doctype html><title>${title}</title><h1>${body ?? title}</h1>`
  return `data:text/html;charset=utf-8,${encodeURIComponent(html)}`
}

export const createTabInWindow = async (
  serviceWorker: Worker,
  windowId: number,
  url: string
): Promise<number> => {
  const tabId = await serviceWorker.evaluate(
    async ({ winId, tabUrl }) => {
      const tab = await chrome.tabs.create({
        windowId: winId,
        url: tabUrl,
        active: false
      })
      return tab.id
    },
    { winId: windowId, tabUrl: url }
  )

  if (tabId === undefined) {
    throw new Error(`Failed to create tab in window ${windowId}`)
  }
  return tabId
}
