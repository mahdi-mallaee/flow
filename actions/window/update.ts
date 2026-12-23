import actions from "~actions"
import isFirefox from "~utils/isFirefox"
import logger from "~utils/logger"
import type { Tab, TabGroup } from "~utils/types"

const shouldOmitUrl = (url?: string): boolean => {
  if (!url) return true
  if (isFirefox() && (url === "about:newtab" || url === "about:home")) {
    return true
  }
  return false
}

/**
 * Updates the tabs and tab groups in the specified window.
 *
 * Creates new session tabs first and only removes the previous window tabs after
 * creation settles, avoiding accidentally closing the window on slow or failed creates.
 */
const update = async (
  windowId: number,
  tabs: Tab[],
  groups: TabGroup[],
  excludeTabIndex?: number
) => {
  let currentWindowTabs = await actions.window.getTabs(windowId)

  const newTabsPromises =
    tabs.length > 0
      ? tabs.map((t) => {
          const createProps: chrome.tabs.CreateProperties = {
            pinned: t.pinned,
            windowId
          }
          if (!shouldOmitUrl(t.url)) {
            createProps.url = t.url
          }
          return chrome.tabs.create(createProps)
        })
      : [chrome.tabs.create({ windowId })]

  try {
    const results = await Promise.allSettled(newTabsPromises)
    const createdAny = results.some((r) => r.status === "fulfilled")
    if (!createdAny) {
      await chrome.tabs.create({ windowId })
    }

    await Promise.allSettled(
      currentWindowTabs.map((t) => chrome.tabs.remove(t.id))
    )
  } catch (error) {
    logger.error("Error updating tabs", error)
  }

  await actions.window.groupTabs(groups, tabs, windowId)
  currentWindowTabs = await actions.window.getTabs(windowId)
  await actions.window.setOpenTabs(currentWindowTabs, excludeTabIndex)
}

export default update
