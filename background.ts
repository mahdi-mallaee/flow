import actions from "~actions"
import store from "~store"
import { UNINSTALL_URL } from "~utils/constants"
import type { BgGlobalVar, Tab } from "~utils/types"
import { DefaultAction, Message } from "~utils/types"
import browser from "webextension-polyfill"
;(globalThis as any).chrome = browser

export {}

let gl: BgGlobalVar = {
  refreshUnsavedWindows: true,
  closingWindow: {
    status: false,
    windowId: -1
  }
}

// Sync extension action button behavior (popup, sessionManager, sidepanel)
actions.background.syncActionBehavior()

if (chrome.action?.onClicked) {
  chrome.action.onClicked.addListener(async (tab) => {
    const settings = await store.settings.getAll()
    if (settings.defaultAction === DefaultAction.sessionManager) {
      await actions.session.openSessionsPage({ windowId: tab?.windowId })
    }
  })
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!info.menuItemId.toString().startsWith("move-")) return;
  const sessionId = info.menuItemId.toString().replace("move-", "");

  const currentTab: Tab = {
    id: tab.id,
    url: tab.url,
    title: tab.title,
    pinned: tab.pinned,
    groupId: tab.groupId,
    iconUrl: tab.favIconUrl,
    windowId: tab.windowId,
    index: tab.index,
  }

  await actions.session.moveTabs({
    targetSession: sessionId,
    tabs: currentTab,
    mode: "context"
  });
});

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    store.onboarding.setCompleted(false)
    actions.session.openOnboardingPage()
    chrome.runtime.setUninstallURL(UNINSTALL_URL)
    actions.background.rebuildContextMenus()
    actions.backup.runInterval()
  } else if (details.reason === "update") {
    chrome.runtime.setUninstallURL(UNINSTALL_URL)
    actions.background.rebuildContextMenus()
    store.settings.update()
    store.onboarding.initOnUpdate()
    actions.backup.runInterval()
  }
})

if (chrome.alarms) {
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === "flow-auto-backup") {
      actions.backup.create({
        status: "interval backups"
      })
    }
  })
}

chrome.runtime.onStartup.addListener(() => {
  gl.refreshUnsavedWindows = false
  actions.session.openFirstSession()
    .then(() => {
      gl.refreshUnsavedWindows = true
    })
  actions.backup.runInterval()
  actions.background.rebuildContextMenus()
})

if (chrome.tabGroups) {
  chrome.tabGroups.onCreated?.addListener(() => {
    actions.session.refreshTabs(gl)
    actions.session.refreshGroups()
  })
  chrome.tabGroups.onRemoved?.addListener(() => {
    if (!gl.closingWindow.status) {
      actions.session.refreshTabs(gl)
    }
  })
  chrome.tabGroups.onMoved?.addListener(() => {
    actions.session.refreshTabs(gl)
    actions.session.refreshGroups()
  })
  chrome.tabGroups.onUpdated?.addListener(() => {
    actions.session.refreshTabs(gl)
    actions.session.refreshGroups()
  })
}

chrome.tabs.onCreated.addListener(() => {
  actions.session.refreshTabs(gl)
})
chrome.tabs.onActivated.addListener(({ windowId }) => {
  if (gl.closingWindow.windowId !== windowId) {
    actions.session.refreshTabs(gl)
  }
})
chrome.tabs.onUpdated.addListener((id, info, tab) => {
  if (info.title && info.title !== "" && !tab.active) {
    /* 
    discarding tabs when they have title ensures that their icon and title is loaded before discarding
    so search functionality works properly 
    */
    actions.window.discardOpenedTab(id)
  }
  if ((info.url || info.groupId || info.pinned !== undefined || (info.title && tab.status !== "loading")) && gl.closingWindow.windowId !== tab.windowId) {
    /*
    onUpdated event fires a lot so refreshing tabs after url change or groupId change makes opening sessions quicker as 
    no other information is needed for refreshing tabs
    */
    actions.session.refreshTabs(gl)
  }
  if (tab.active) {
    actions.window.setBadgeColors({ windowId: tab.windowId })
  }
})

chrome.tabs.onRemoved.addListener((_, info) => {
  if (!info.isWindowClosing) {
    actions.session.refreshTabs(gl)
  } else {
    gl.closingWindow.status = true
    gl.closingWindow.windowId = info.windowId
  }
})
chrome.tabs.onAttached.addListener(() => {
  actions.session.refreshTabs(gl)
  actions.window.refreshUnsavedWindows()
})
chrome.tabs.onDetached.addListener(() => {
  actions.session.refreshTabs(gl)
  actions.window.refreshUnsavedWindows()
})
chrome.tabs.onMoved.addListener(() => {
  actions.session.refreshTabs(gl)
})
chrome.tabs.onReplaced.addListener(() => {
  actions.session.refreshTabs(gl)
})

chrome.windows.onBoundsChanged?.addListener(() => {
  actions.window.refreshWindowPositions()
})
chrome.windows.onRemoved.addListener(() => {
  actions.window.refreshUnsavedWindows()
  actions.session.refreshOpenSessions()
})
chrome.windows.onFocusChanged.addListener((windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) return;
  actions.window.setBadgeColors({ windowId })
})

chrome.windows.onCreated.addListener((window) => {
  chrome.windows.getAll()
    .then(win => {
      if (win.length === 1) {
        /*
          sometime the browser wont be closed completely so the runtime.onStartup wont run
          when there is only one window (happend on Mac OS) so I just run the openFirstSession here.
        */
        actions.session.openFirstSession()
          .then(() => {
            actions.window.setBadgeColors({ windowId: window.id })
          })
      } else {
        if (gl.refreshUnsavedWindows) {
          actions.window.refreshUnsavedWindows()
            .then(() => {
              actions.window.setBadgeColors({ windowId: window.id })
            })
        }
      }
    })
})

chrome.runtime.onMessage.addListener((
  { message, payload }:
    { message: Message, payload: any }, sender, sendResponse) => {

  actions.background.messageControl(gl, sender, message, payload, sendResponse)

  return true
})