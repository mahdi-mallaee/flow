import actions from "~actions"

type OpenSessionsPageInput = {
  windowId?: number
  pin?: boolean
  active?: boolean
  sessionId?: string
}

const openSessionsPage = async ({
  windowId,
  pin = true,
  active = true,
  sessionId
}: OpenSessionsPageInput = {}) => {
  const targetWindowId = actions.window.checkId(windowId)
    ? windowId
    : (await chrome.windows.getCurrent()).id
  const baseUrl = chrome.runtime.getURL("tabs/sessions.html")
  const targetUrl = sessionId
    ? `${baseUrl}?sessionId=${encodeURIComponent(sessionId)}`
    : baseUrl
  const windowTabs = await actions.window.getTabs(targetWindowId)
  const existingTab = windowTabs?.find((tab) => tab.url?.startsWith(baseUrl))

  if (existingTab) {
    await chrome.tabs.update(
      existingTab.id,
      sessionId ? { active: true, url: targetUrl } : { active: true }
    )
    await chrome.windows.update(targetWindowId, { focused: true })
  } else {
    await chrome.tabs.create({
      url: targetUrl,
      pinned: pin,
      active,
      index: 0,
      windowId: targetWindowId
    })
  }
}

export default openSessionsPage
