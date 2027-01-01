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
  const requestedIndex =
    typeof excludeTabIndex === "number" && excludeTabIndex >= 0
      ? tabs.findIndex((tab) => tab.index === excludeTabIndex)
      : -1
  const savedIndex = tabs.findIndex((tab) => tab.active === true)
  const restoreActive = requestedIndex >= 0 || savedIndex >= 0
  let selectedId: number | undefined

  const newTabsPromises =
    tabs.length > 0
      ? tabs.map((t) => {
          const createProps: chrome.tabs.CreateProperties = {
            pinned: t.pinned,
            windowId
          }
          // Leave the browser's previous behavior intact for older sessions.
          if (restoreActive) {
            createProps.active = false
          }
          if (!shouldOmitUrl(t.url)) {
            createProps.url = t.url
          }
          return chrome.tabs.create(createProps)
        })
      : [chrome.tabs.create({ windowId })]

  try {
    const results = await Promise.allSettled(newTabsPromises)
    const lastCreated = results.findLast((r) => r.status === "fulfilled")
    if (!lastCreated) {
      await chrome.tabs.create({ windowId })
    } else if (restoreActive) {
      // Results stay in input order even if a create fails or pinned tabs move.
      const selected = [results[requestedIndex], results[savedIndex]].find(
        (r) => r?.status === "fulfilled"
      )
      selectedId = (selected ?? lastCreated).value.id
    }

    await Promise.allSettled(
      currentWindowTabs.map((t) => chrome.tabs.remove(t.id))
    )
  } catch (error) {
    logger.error("Error updating tabs", error)
  }

  await actions.window.groupTabs(groups, tabs, windowId)
  if (selectedId !== undefined) {
    try {
      await chrome.tabs.update(selectedId, { active: true })
    } catch (error) {
      logger.warn("Could not activate the restored tab", error)
    }
  }
  currentWindowTabs = await actions.window.getTabs(windowId)
  await actions.window.setOpenTabs(
    currentWindowTabs,
    currentWindowTabs.findIndex((tab) => tab.active)
  )
}

export default update
