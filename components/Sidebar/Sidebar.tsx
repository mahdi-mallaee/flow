import { useStorage } from "@plasmohq/storage/hook"
import { useEffect, useMemo, useState } from "react"
import { BiWindowOpen } from "react-icons/bi"
import { FaSnowflake } from "react-icons/fa"
import {
  MdAdd,
  MdClose,
  MdDone,
  MdOutlineDelete,
  MdPushPin,
  MdSearch
} from "react-icons/md"
import actions from "~actions"
import { localStore } from "~utils/storageManager"
import { StoreKeys, type Session, type UnsavedWindow } from "~utils/types"
import "./Sidebar.scss"

interface SidebarProps {
  sessions: Session[]
  selectedSessionId: string
  sessionClickHandler: (session: Session) => void
  createSessionHandler?: (title: string) => Promise<void>
  deleteSessionHandler?: (session: Session) => void
  openSessionHandler?: (session: Session) => void
  saveUnsavedWindowHandler?: (window: UnsavedWindow) => Promise<void>
}

const Sidebar = ({
  sessions,
  selectedSessionId,
  sessionClickHandler,
  createSessionHandler,
  deleteSessionHandler,
  openSessionHandler,
  saveUnsavedWindowHandler
}: SidebarProps) => {
  const [filterText, setFilterText] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [currentWindowId, setCurrentWindowId] = useState<number>(-1)
  const [windowPreviews, setWindowPreviews] = useState<
    Record<number, { activeTitle: string; tabCount: number }>
  >({})

  const [unsavedWindows = []] = useStorage<UnsavedWindow[]>(
    {
      key: StoreKeys.unsavedWindows,
      instance: localStore
    },
    []
  )

  useEffect(() => {
    let cancelled = false
    const loadPreviews = async () => {
      const next: Record<number, { activeTitle: string; tabCount: number }> = {}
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
        setWindowPreviews(next)
      }
    }

    if (unsavedWindows.length > 0) {
      loadPreviews()
    } else {
      setWindowPreviews({})
    }

    return () => {
      cancelled = true
    }
  }, [unsavedWindows])

  useEffect(() => {
    chrome.windows.getCurrent().then((win) => {
      if (win?.id && win.id > 0) {
        setCurrentWindowId(win.id)
      }
    })
    actions.window.refreshUnsavedWindows()
  }, [])

  const handleFocusWindow = async (windowId: number) => {
    if (actions.window.checkId(windowId)) {
      await chrome.windows.update(windowId, { focused: true })
    }
  }

  const handleAddAsSession = async (win: UnsavedWindow) => {
    if (saveUnsavedWindowHandler) {
      await saveUnsavedWindowHandler(win)
    } else {
      const checkLimit = await actions.session.checkNumberLimit()
      if (!checkLimit) return
      await actions.session.create({ windowId: win.id })
      await actions.window.refreshUnsavedWindows()
      await actions.session.refreshOpenSessions()
    }
  }

  const filteredSessions = useMemo(() => {
    if (!filterText.trim()) return sessions
    const query = filterText.toLowerCase()
    return sessions.filter((s) => s.title.toLowerCase().includes(query))
  }, [sessions, filterText])

  const handleCreateSubmit = async () => {
    if (createSessionHandler) {
      await createSessionHandler(newTitle.trim())
    }
    setNewTitle("")
    setIsCreating(false)
  }

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="title-area">
          <span className="sessions-title">Sessions</span>
          <span className="session-count-badge">{sessions.length}</span>
        </div>
        <button
          type="button"
          className="new-session-btn"
          title="Create New Session"
          onClick={() => setIsCreating(true)}
        >
          <MdAdd />
          <span>New</span>
        </button>
      </div>

      {isCreating && (
        <div className="new-session-input-card">
          <input
            autoFocus
            type="text"
            placeholder="Session name..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreateSubmit()
              if (e.key === "Escape") {
                setIsCreating(false)
                setNewTitle("")
              }
            }}
          />
          <div className="input-actions">
            <button
              type="button"
              className="confirm-btn"
              onClick={handleCreateSubmit}
              title="Save"
            >
              <MdDone />
            </button>
            <button
              type="button"
              className="cancel-btn"
              onClick={() => {
                setIsCreating(false)
                setNewTitle("")
              }}
              title="Cancel"
            >
              <MdClose />
            </button>
          </div>
        </div>
      )}

      {sessions.length > 4 && (
        <div className="sidebar-search">
          <MdSearch aria-hidden="true" />
          <input
            type="text"
            placeholder="Filter sessions..."
            aria-label="Filter sessions"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && filterText) {
                setFilterText("")
              }
            }}
          />
          {filterText && (
            <button
              type="button"
              className="clear-search-btn"
              title="Clear filter"
              aria-label="Clear filter"
              onClick={() => setFilterText("")}
            >
              <MdClose />
            </button>
          )}
        </div>
      )}

      <div className="sessions-container">
        {filteredSessions.map((session) => {
          const isSelected = selectedSessionId === session.id
          return (
            <div
              className={`session ${isSelected ? "selected" : ""}`}
              key={session.id}
              onClick={() => sessionClickHandler(session)}
            >
              <div className={`tabs-count color-${session.colorCode}`}>
                {session.tabs.length <= 99 ? session.tabs.length : "99+"}
              </div>

              <div className="session-info">
                <div className="session-name" title={session.title}>
                  {session.title}
                </div>
                {(session.main || session.freeze || session.isOpen) && (
                  <div className="session-badges">
                    {session.main && (
                      <span className="badge-icon main" title="Main Session">
                        <MdPushPin />
                      </span>
                    )}
                    {session.freeze && (
                      <span className="badge-icon freeze" title="Session Frozen">
                        <FaSnowflake />
                      </span>
                    )}
                    {session.isOpen && (
                      <span
                        className="status-dot open"
                        title={`Open in window #${session.windowId}`}
                      />
                    )}
                  </div>
                )}
              </div>

              <div className="session-hover-actions">
                {openSessionHandler && (
                  <button
                    type="button"
                    className="action-icon-btn"
                    title={session.isOpen ? "Focus Window" : "Open Session"}
                    onClick={(e) => {
                      e.stopPropagation()
                      openSessionHandler(session)
                    }}
                  >
                    <BiWindowOpen />
                  </button>
                )}
                {deleteSessionHandler && (
                  <button
                    type="button"
                    className="action-icon-btn delete"
                    title="Delete Session"
                    onClick={(e) => {
                      e.stopPropagation()
                      deleteSessionHandler(session)
                    }}
                  >
                    <MdOutlineDelete />
                  </button>
                )}
              </div>
            </div>
          )
        })}

        {filteredSessions.length === 0 && sessions.length > 0 && (
          <div className="no-sessions-found">No sessions matching search</div>
        )}
      </div>

      {unsavedWindows && unsavedWindows.length > 0 && (
        <div className="unsaved-windows-section">
          <div className="unsaved-header">
            <div className="title-area">
              <span className="unsaved-title">Unsaved Windows</span>
              <span className="unsaved-count-badge">
                {unsavedWindows.length}
              </span>
            </div>
          </div>

          <div className="unsaved-container">
            {unsavedWindows.map((win) => {
              const isCurrent = win.id === currentWindowId
              const preview = windowPreviews[win.id]
              const count = preview?.tabCount ?? win.tabsCount
              const subtitle =
                preview?.activeTitle || "Click + to save as a session"
              return (
                <div
                  key={win.id}
                  className={`unsaved-window ${isCurrent ? "current" : ""}`}
                  onClick={() => handleFocusWindow(win.id)}
                  title={
                    isCurrent
                      ? "Current window (click to focus)"
                      : "Unsaved window (click to focus)"
                  }
                >
                  <div className="tabs-count">
                    {count <= 99 ? count : "99+"}
                  </div>

                  <div className="window-info">
                    <div className="window-name-row">
                      <span className="window-name">
                        {isCurrent ? "Current Window" : "Open Window"}
                      </span>
                      {isCurrent && <span className="current-badge">Current</span>}
                    </div>
                    <span className="window-subtitle" title={subtitle}>
                      {subtitle}
                    </span>
                  </div>

                  <div className="window-actions">
                    <button
                      type="button"
                      className="action-icon-btn add"
                      title="Save as Session"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleAddAsSession(win)
                      }}
                    >
                      <MdAdd />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default Sidebar