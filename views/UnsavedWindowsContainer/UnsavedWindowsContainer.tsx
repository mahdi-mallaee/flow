import { useStorage } from "@plasmohq/storage/hook"
import { AnimatePresence, motion } from "motion/react"
import { useEffect, useState } from "react"
import { MdAdd, MdTab } from "react-icons/md"
import actions from "~actions"
import useAlertMessage from "~hooks/useAlertMessage"
import store from "~store"
import { WINDOWID_NONE } from "~utils/constants"
import { localStore } from "~utils/storageManager"
import { StoreKeys, type UnsavedWindow } from "~utils/types"
import "./UnsavedWindowsContainer.scss"

interface WindowPreview {
  activeTitle: string
  tabCount: number
}

const UnsavedWindowsContainer = ({
  onSessionSaved
}: {
  onSessionSaved?: (sessionId: string) => void
}) => {
  const [unsavedWindows] = useStorage<UnsavedWindow[]>(
    {
      key: StoreKeys.unsavedWindows,
      instance: localStore
    },
    []
  )

  const { showAlert, renderAlert } = useAlertMessage()
  const [currentWindowId, setCurrentWindowId] = useState<number>(WINDOWID_NONE)
  const [initialAnimation, setInitialAnimation] = useState(false)
  const [previews, setPreviews] = useState<Record<number, WindowPreview>>({})

  const addAsSessionButtonClickHandler = async (window: UnsavedWindow) => {
    const checkLimit = await actions.session.checkNumberLimit()
    if (!checkLimit) {
      showAlert({
        text: "You've reached session numbers limit!",
        type: "warning"
      })
      return
    }
    const result = await actions.session.create({ windowId: window.id })
    if (!result) {
      showAlert({ text: "Session creation failed", type: "error" })
      return
    }

    if (onSessionSaved) {
      const openStatuses = await store.sessions.getOpenStatus()
      const created = openStatuses.find((s) => s.windowId === window.id)
      if (created) {
        onSessionSaved(created.sessionId)
      }
    }

    await actions.session.refreshOpenSessions()
    await actions.window.refreshUnsavedWindows()
  }

  const focusWindowHandler = async (windowId: number) => {
    if (actions.window.checkId(windowId)) {
      await chrome.windows.update(windowId, { focused: true })
    }
  }

  useEffect(() => {
    chrome.windows.getCurrent().then((currentWindow) => {
      if (currentWindow.id && currentWindow.id > 0) {
        setCurrentWindowId(currentWindow.id)
      }
    })
    const timer = setTimeout(() => {
      setInitialAnimation(true)
    }, 200)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    let cancelled = false
    const loadPreviews = async () => {
      const next: Record<number, WindowPreview> = {}
      await Promise.all(
        unsavedWindows.map(async (win) => {
          try {
            const tabs = await chrome.tabs.query({ windowId: win.id })
            const contentTabs = tabs.filter((t) => {
              const url = t.pendingUrl || t.url || ""
              return (
                url !== "" &&
                !url.startsWith("about:blank") &&
                !url.startsWith("chrome-extension://") &&
                !url.startsWith("moz-extension://") &&
                !url.startsWith("chrome://newtab") &&
                !url.startsWith("about:newtab")
              )
            })
            const activeTab =
              contentTabs.find((t) => t.active) ||
              contentTabs[0] ||
              tabs.find((t) => t.active) ||
              tabs[0]
            next[win.id] = {
              activeTitle: activeTab?.title || activeTab?.url || "",
              tabCount: tabs.length || win.tabsCount
            }
          } catch {
            next[win.id] = { activeTitle: "", tabCount: win.tabsCount }
          }
        })
      )
      if (!cancelled) {
        setPreviews(next)
      }
    }

    if (unsavedWindows.length > 0) {
      loadPreviews()
    } else {
      setPreviews({})
    }

    return () => {
      cancelled = true
    }
  }, [unsavedWindows])

  const sortedWindows = [...unsavedWindows].sort((a, b) => {
    if (a.id === currentWindowId) return -1
    if (b.id === currentWindowId) return 1
    return 0
  })

  return (
    <>
      {renderAlert()}
      <AnimatePresence>
        {sortedWindows.length >= 1 && (
          <motion.section
            className="unsaved-windows-container"
            aria-label="Unsaved Windows"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <div className="section-header">
              <span className="section-title">Unsaved Windows</span>
              <span className="section-count">{sortedWindows.length}</span>
            </div>

            <div className="unsaved-windows">
              <AnimatePresence>
                {sortedWindows.map((win) => {
                  const isCurrent = win.id === currentWindowId
                  const preview = previews[win.id]
                  const count = preview?.tabCount ?? win.tabsCount
                  const subtitle =
                    preview?.activeTitle || "Ready to save as a session"

                  return (
                    <motion.div
                      key={win.id}
                      initial={{
                        opacity: initialAnimation ? 0 : 1,
                        height: initialAnimation ? 0 : "auto"
                      }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                      style={{ overflow: "hidden" }}
                    >
                      <div
                        className={`unsaved-window ${isCurrent ? "current" : ""}`}
                        onClick={() => focusWindowHandler(win.id)}
                      >
                        <div className="window-icon" aria-hidden="true">
                          <MdTab />
                        </div>
                        <div className="window-details">
                          <div className="window-title-row">
                            <span className="window-label">
                              {isCurrent ? "Current Window" : "Open Window"}
                            </span>
                            <span className="tabs-pill">
                              {count} {count === 1 ? "tab" : "tabs"}
                            </span>
                          </div>
                          <div className="window-subtitle" title={subtitle}>
                            {subtitle}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="add-as-session-button"
                          title="Save this window as a session"
                          onClick={(e) => {
                            e.stopPropagation()
                            addAsSessionButtonClickHandler(win)
                          }}
                        >
                          <MdAdd />
                          <span>Save Session</span>
                        </button>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}

export default UnsavedWindowsContainer
