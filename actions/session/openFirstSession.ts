import actions from "~actions"
import store from "~store"
import { type Session, type Tab } from "~utils/types"

const MAX_STARTUP_RETRIES = 5
let openingFirstSession = false

/**
 * Runs at browser startup and assigns the opened window to its corresponding session.
 *
 * If there is a main session and the last closed window matches the main session's window,
 * it will assign them together.
 *
 * If there is a main session and it was not the last closed window, it will open that session.
 */
const openFirstSession = async (attempt = 0) => {
  if (openingFirstSession) return
  openingFirstSession = true

  let shouldRetry = false

  try {
    const sessions = await store.sessions.getAll()
    const mainSession = sessions.find((session) => session.main === true)
    const windows = await chrome.windows.getAll()

    if (mainSession) {
      if (windows && windows.length === 1) {
        const windowTabs = await actions.window.getTabs(windows[0].id)

        if (compareTabs(windowTabs, mainSession.tabs)) {
          await store.sessions.setOpenStatus(mainSession.id, {
            isOpen: true,
            windowId: windows[0].id
          })
        } else {
          await openMainSession(mainSession)
        }
      } else {
        await openMainSession(mainSession)
      }
    } else if (windows && sessions.length > 0) {
      let matched = false
      for (const window of windows) {
        const windowTabs = await actions.window.getTabs(window.id)
        for (const session of sessions) {
          if (compareTabs(windowTabs, session.tabs)) {
            matched = true
            await store.sessions.setOpenStatus(session.id, {
              isOpen: true,
              windowId: window.id
            })
            break
          }
        }
      }

      if (!matched && attempt < MAX_STARTUP_RETRIES) {
        shouldRetry = true
      }
    }

    await actions.session.refreshOpenSessions()
    await actions.window.refreshUnsavedWindows()
  } finally {
    openingFirstSession = false
  }

  if (shouldRetry) {
    setTimeout(() => {
      openFirstSession(attempt + 1)
    }, 300)
  }
}

const openMainSession = async (mainSession: Session) => {
  const newWindowId = await actions.session.open(mainSession.id)
  if (!actions.window.checkId(newWindowId)) {
    return
  }
  const windows = await chrome.windows.getAll()
  for (const window of windows) {
    if (window.id !== newWindowId) {
      await chrome.windows.remove(window.id)
    }
  }
}

/*
This condition below ensures that the opened window is same as the last closed window.

Sometimes even though in browser settings it is set to open the last window onStartup
the OS (happened on Mac OS) doesn't let the browser open the last closed window.
*/
const compareTabs = (windowTabs: Tab[], sessionTabs: Tab[]): boolean => {
  if (windowTabs.length !== sessionTabs.length) {
    return false
  }

  for (let i = 0; i < windowTabs.length; i++) {
    if (windowTabs[i].url !== sessionTabs[i].url) {
      return false
    }
  }

  return true
}

export default openFirstSession
