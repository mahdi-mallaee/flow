type OpenOnboardingPageInput = {
  windowId?: number
  active?: boolean
}

const openOnboardingPage = async ({
  windowId,
  active = true
}: OpenOnboardingPageInput = {}) => {
  const baseUrl = chrome.runtime.getURL("tabs/onboarding.html")
  const existingTabs = await chrome.tabs.query({ url: `${baseUrl}*` })
  const existingTab = existingTabs[0]

  if (existingTab?.id) {
    await chrome.tabs.update(existingTab.id, { active })
    if (existingTab.windowId && existingTab.windowId > 0) {
      await chrome.windows.update(existingTab.windowId, { focused: true })
    }
    return
  }

  const createProps: chrome.tabs.CreateProperties = {
    url: baseUrl,
    active
  }
  if (windowId && windowId > 0) {
    createProps.windowId = windowId
  }
  await chrome.tabs.create(createProps)
}

export default openOnboardingPage
