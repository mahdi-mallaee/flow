import { useEffect, useRef, useState, type MouseEvent } from "react"
import { MdAdd, MdClose, MdDone, MdLayers } from "react-icons/md"
import actions from "~actions"
import { ReorderItem, ReorderList } from "~components/ReorderList/Reorder"
import SessionCard from "~components/SessionCard"
import useAlertMessage from "~hooks/useAlertMessage"
import useSessions from "~hooks/useSessions"
import useSettings from "~hooks/useSettings"
import store from "~store"
import { INPUT_MAX_LENGTH } from "~utils/constants"
import { type Session } from "~utils/types"
import "./SessionsContainer.scss"

type SessionFilter = "all" | "open" | "frozen"

const SessionsContainer = ({
  autoRenameSessionId,
  onAutoRenameHandled
}: {
  autoRenameSessionId?: string | null
  onAutoRenameHandled?: () => void
} = {}) => {
  const [sessionTitleInput, setSessionTitleInput] = useState("")
  const [gettingSessionName, setGettingSessionName] = useState(false)
  const [filter, setFilter] = useState<SessionFilter>("all")
  const { showAlert, renderAlert } = useAlertMessage()

  const settings = useSettings()
  const sessions = useSessions()
  const [orderedSessions, setOrderedSessions] = useState<Session[]>(sessions)
  const isDraggingRef = useRef(false)
  const hasReorderedRef = useRef(false)
  const latestOrderRef = useRef<Session[]>(sessions)

  useEffect(() => {
    if (!isDraggingRef.current) {
      setOrderedSessions(sessions)
      latestOrderRef.current = sessions
    }
  }, [sessions])

  const handleLiveReorder = (nextOrder: Session[]) => {
    hasReorderedRef.current = true
    latestOrderRef.current = nextOrder
    setOrderedSessions(nextOrder)
  }

  const handleDragStart = () => {
    isDraggingRef.current = true
    hasReorderedRef.current = false
  }

  const handleDragEnd = async () => {
    isDraggingRef.current = false
    if (hasReorderedRef.current) {
      hasReorderedRef.current = false
      await store.sessions.setAll(latestOrderRef.current)
    }
  }

  const mainButtonClickHandler = (id: string) => {
    const session = sessions.find((s) => s.id === id)
    if (session) {
      store.sessions.basicUpdate(id, { main: !session.main })
    }
  }

  const deleteSession = async (session: Session) => {
    if (settings.createBackupBeforeSessionDelete) {
      const result = await actions.backup.create({
        status: "before deleting session",
        relatedItem: {
          title: session.title,
          type: "session"
        }
      })

      if (!result) {
        showAlert({
          text: "Backup creation failed",
          type: "error"
        })
        return
      }
    }
    await store.sessions.remove(session.id)
    actions.window.refreshUnsavedWindows()
  }

  const editSession = async (id: string, title: string, callBack: Function) => {
    if (title) {
      const duplicateSession = sessions.find(
        (s) => s.id !== id && s.title === title
      )
      if (duplicateSession) {
        showAlert({
          text: "Another session with this name already exists",
          type: "info"
        })
        return
      }

      const result = await store.sessions.basicUpdate(id, { title })
      if (!result) {
        showAlert({ text: "Session edit failed", type: "error" })
        return
      }
    }
    callBack()
    actions.background.rebuildContextMenus()
  }

  const newSessionClickHandler = () => {
    setGettingSessionName(true)
  }

  const _createNewSession = async () => {
    const trimmed = sessionTitleInput.trim()
    if (trimmed) {
      const duplicateSession = sessions.find((s) => s.title === trimmed)
      if (duplicateSession) {
        showAlert({
          text: "Another session with this name already exists",
          type: "info"
        })
        return
      }
    }
    const checkLimit = await actions.session.checkNumberLimit()
    if (!checkLimit) {
      showAlert({
        text: "You've reached session numbers limit!",
        type: "warning"
      })
      return
    }

    let windowId = -1
    if (settings.createSessionInCurrentWindow) {
      windowId = (await chrome.windows.getCurrent()).id
    }

    const result = await actions.session.create({
      windowId,
      title: trimmed,
      updateWindow: settings.createSessionInCurrentWindow
    })
    if (!result) {
      showAlert({ text: "Session creation failed", type: "error" })
    }

    setGettingSessionName(false)
    setSessionTitleInput("")
  }

  const sessionClickHandler = async (session: Session, e: MouseEvent) => {
    if (!session.isOpen) {
      const windowId = (await chrome.windows.getCurrent()).id
      await actions.session.open(session.id, e.ctrlKey || e.metaKey, windowId)
    } else {
      showAlert({
        text: "This session is already open",
        type: "info"
      })
      chrome.windows.update(session.windowId, { focused: true })
    }
  }

  const scrollRef = useRef(null)

  const openCount = sessions.filter((s) => s.isOpen).length
  const frozenCount = sessions.filter((s) => s.freeze).length

  const filteredSessions =
    filter === "open"
      ? orderedSessions.filter((s) => s.isOpen)
      : filter === "frozen"
        ? orderedSessions.filter((s) => s.freeze)
        : orderedSessions

  return (
    <>
      {renderAlert()}
      <section className="sessions-container" aria-label="Saved Sessions">
        <div className="section-header">
          <div className="section-left">
            <span className="section-title">Saved Sessions</span>
            <span className="section-count">{sessions.length}</span>
          </div>
          {!gettingSessionName && (
            <button
              type="button"
              className="new-session-button"
              onClick={newSessionClickHandler}
            >
              <MdAdd />
              <span>Add new session</span>
            </button>
          )}
        </div>

        <div className="sessions" ref={scrollRef}>
          {sessions.length >= 2 && (
            <div className="session-filter-pills" role="group" aria-label="Filter sessions">
              <button
                type="button"
                className={`filter-pill ${filter === "all" ? "active" : ""}`}
                aria-pressed={filter === "all"}
                onClick={() => setFilter("all")}
              >
                All <span className="pill-count">{sessions.length}</span>
              </button>
              <button
                type="button"
                className={`filter-pill ${filter === "open" ? "active" : ""}`}
                aria-pressed={filter === "open"}
                onClick={() => setFilter("open")}
              >
                Open <span className="pill-count">{openCount}</span>
              </button>
              <button
                type="button"
                className={`filter-pill ${filter === "frozen" ? "active" : ""}`}
                aria-pressed={filter === "frozen"}
                onClick={() => setFilter("frozen")}
              >
                Frozen <span className="pill-count">{frozenCount}</span>
              </button>
            </div>
          )}

          {gettingSessionName && (
            <div className="get-session-title-container">
              <input
                maxLength={INPUT_MAX_LENGTH}
                autoFocus
                type="text"
                value={sessionTitleInput}
                onChange={(e) => setSessionTitleInput(e.target.value)}
                name="session-title-input"
                placeholder="Session name (optional)..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") _createNewSession()
                  if (e.key === "Escape") {
                    setGettingSessionName(false)
                    setSessionTitleInput("")
                  }
                }}
              />
              <button
                type="button"
                className="icon-button confirm-btn"
                title="Create session"
                onClick={() => _createNewSession()}
              >
                <MdDone />
              </button>
              <button
                type="button"
                className="icon-button"
                title="Cancel"
                onClick={() => {
                  setGettingSessionName(false)
                  setSessionTitleInput("")
                }}
              >
                <MdClose />
              </button>
            </div>
          )}

          {settings.showLargeSessionWarning &&
            sessions.findIndex((s) => s.tabs.length > 30) >= 0 && (
              <div className="limit-number">
                <span>Sessions with over 30 tabs may open slower.</span>
                <button
                  type="button"
                  className="icon-button"
                  title="Dismiss warning"
                  onClick={() =>
                    store.settings.set({ showLargeSessionWarning: false })
                  }
                >
                  <MdClose />
                </button>
              </div>
            )}

          {sessions.length === 0 ? (
            <div className="empty-sessions-card">
              <div className="empty-icon" aria-hidden="true">
                <MdLayers />
              </div>
              <div className="empty-title">No saved sessions yet</div>
              <div className="empty-desc">
                Save your current window above or add a new session to organize
                tabs into workspaces.
              </div>
            </div>
          ) : filteredSessions.length === 0 ? (
            <div className="empty-filter-state">
              <span>
                No {filter === "open" ? "open" : "frozen"} sessions
              </span>
              <button
                type="button"
                className="show-all-btn"
                onClick={() => setFilter("all")}
              >
                Show all
              </button>
            </div>
          ) : filter === "all" ? (
            <ReorderList
              items={orderedSessions}
              onReorder={handleLiveReorder}
            >
              {orderedSessions.map((session) => (
                <ReorderItem
                  key={session.id}
                  value={session}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                >
                  <SessionCard
                    session={session}
                    sessionClickHandler={sessionClickHandler}
                    mainButtonClickHandler={mainButtonClickHandler}
                    deleteSession={deleteSession}
                    autoRename={session.id === autoRenameSessionId}
                    onAutoRenameHandled={onAutoRenameHandled}
                    editSession={(
                      id: string,
                      title: string,
                      callBack: Function
                    ) => {
                      editSession(id, title, callBack)
                    }}
                  />
                </ReorderItem>
              ))}
            </ReorderList>
          ) : (
            <div className="filtered-sessions-list">
              {filteredSessions.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  sessionClickHandler={sessionClickHandler}
                  mainButtonClickHandler={mainButtonClickHandler}
                  deleteSession={deleteSession}
                  autoRename={session.id === autoRenameSessionId}
                  onAutoRenameHandled={onAutoRenameHandled}
                  editSession={(
                    id: string,
                    title: string,
                    callBack: Function
                  ) => {
                    editSession(id, title, callBack)
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export default SessionsContainer
