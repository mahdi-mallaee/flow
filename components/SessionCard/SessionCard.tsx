import { useEffect, useId, useRef, useState, type MouseEvent } from "react"
import { BiWindowOpen } from "react-icons/bi"
import { FaSnowflake } from "react-icons/fa"
import { HiOutlineBars2 } from "react-icons/hi2"
import {
  MdCheck,
  MdClose,
  MdDone,
  MdListAlt,
  MdMoreVert,
  MdOpenInNew,
  MdOutlineDelete,
  MdOutlineEdit,
  MdOutlinePushPin,
  MdPushPin
} from "react-icons/md"
import { useNavigate } from "react-router-dom"
import actions from "~actions"
import ConfirmDialog from "~components/ConfirmDialog"
import { ItemDragController } from "~components/ReorderList/Reorder"
import store from "~store"
import { INPUT_MAX_LENGTH, NUMBER_OF_COLOR_CODES } from "~utils/constants"
import type { Session } from "~utils/types"
import "./SessionCard.scss"

type SessionCardArgs = {
  session: Session
  sessionClickHandler: (session: Session, e: MouseEvent) => void
  mainButtonClickHandler: (id: string) => void
  deleteSession: (session: Session) => void
  editSession: (id: string, title: string, callBack: Function) => void
  autoRename?: boolean
  onAutoRenameHandled?: () => void
  isHighlighted?: boolean
}

type State = "default" | "title-edit" | "delete-confirmation"

const COLOR_LABELS: Record<number, string> = {
  1: "Coral",
  2: "Green",
  3: "Blue",
  4: "Purple",
  5: "Yellow"
}

const SessionCard = ({
  session,
  sessionClickHandler,
  mainButtonClickHandler,
  deleteSession,
  editSession,
  autoRename = false,
  onAutoRenameHandled,
  isHighlighted = false
}: SessionCardArgs) => {
  const [sessionTitleInput, setSessionTitleInput] = useState("")
  const [sessionCardState, setSessionCardState] = useState<State>("default")
  const [showCloseConfirm, setShowCloseConfirm] = useState(false)
  const nav = useNavigate()

  useEffect(() => {
    if (!session.isOpen) {
      setShowCloseConfirm(false)
    }
  }, [session.isOpen])

  useEffect(() => {
    if (autoRename) {
      setSessionTitleInput("")
      setSessionCardState("title-edit")
      onAutoRenameHandled?.()
    }
  }, [autoRename])

  const menuId = useId()
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const popoverRef = useRef<HTMLDivElement | null>(null)

  const closePopover = () => {
    const el = popoverRef.current
    if (!el) return
    try {
      if (el.matches(":popover-open")) {
        el.hidePopover()
      }
    } catch {
      // ignore if unsupported
    }
  }

  // Fallback positioning for browsers without CSS Anchor Positioning (e.g. Firefox)
  useEffect(() => {
    const popoverEl = popoverRef.current
    if (!popoverEl) return

    const handleBeforeToggle = (event: Event) => {
      const toggleEvent = event as ToggleEvent
      if (toggleEvent.newState !== "open") return
      if (
        typeof CSS !== "undefined" &&
        CSS.supports("position-area: block-end")
      ) {
        return
      }
      const trigger = triggerRef.current
      if (!trigger) return
      const rect = trigger.getBoundingClientRect()
      const menuWidth = 224
      const left = Math.max(
        8,
        Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8)
      )
      const estimatedHeight = 330
      const openAbove =
        rect.bottom + estimatedHeight > window.innerHeight &&
        rect.top > estimatedHeight
      popoverEl.style.position = "fixed"
      popoverEl.style.inset = "auto"
      popoverEl.style.margin = "0"
      popoverEl.style.left = `${left}px`
      popoverEl.style.top = openAbove
        ? `${Math.max(8, rect.top - estimatedHeight - 4)}px`
        : `${rect.bottom + 4}px`
    }

    popoverEl.addEventListener("beforetoggle", handleBeforeToggle)
    return () => {
      popoverEl.removeEventListener("beforetoggle", handleBeforeToggle)
    }
  }, [])

  const submitRename = () => {
    const nextTitle = sessionTitleInput.trim()
    if (!nextTitle) {
      setSessionCardState("default")
      setSessionTitleInput("")
      return
    }
    editSession(session.id, nextTitle, () => {
      setSessionCardState("default")
      setSessionTitleInput("")
    })
  }

  const handleToggleFreeze = async () => {
    closePopover()
    await store.sessions.setOpenStatus(session.id, {
      freeze: !(session.freeze || false)
    })
    await actions.session.refreshTabs()
  }

  const handleColorSelect = async (code: number) => {
    await store.sessions.basicUpdate(session.id, { colorCode: code })
  }

  const hasBadges = session.isOpen || session.main || session.freeze

  if (sessionCardState === "delete-confirmation") {
    return (
      <div className="session">
        <div className="delete-confirmation-container">
          <span className="confirmation-text">
            Delete &quot;{session.title}&quot;?
          </span>
          <button
            type="button"
            className="inline-confirm-btn cancel"
            onClick={() => setSessionCardState("default")}
          >
            Cancel
          </button>
          <button
            type="button"
            className="inline-confirm-btn danger"
            onClick={() => deleteSession(session)}
          >
            Delete
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`session ${isHighlighted ? "newly-saved" : ""}`}>
      <div
        className={`session-container ${session.isOpen ? "open" : ""}`}
        title={
          session.isOpen ? "Click to focus window" : "Click to open window"
        }
        onClick={(e) => {
          if (sessionCardState === "title-edit") return
          sessionClickHandler(session, e)
        }}
      >
        <ItemDragController id={session.id}>
          <span
            className="drag-handle"
            title="Drag to reorder"
            onClick={(e) => e.stopPropagation()}
          >
            <HiOutlineBars2 />
          </span>
        </ItemDragController>

        <div className={`tabs-count color-${session.colorCode}`}>
          {session.tabs.length <= 99 ? session.tabs.length : "99+"}
        </div>

        {sessionCardState === "title-edit" ? (
          <div
            className="inline-rename-area"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              autoFocus
              maxLength={INPUT_MAX_LENGTH}
              type="text"
              className="edit-title-input"
              placeholder={session.title}
              value={sessionTitleInput}
              aria-label="Session title"
              onChange={(e) => setSessionTitleInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submitRename()
                if (e.key === "Escape") {
                  setSessionCardState("default")
                  setSessionTitleInput("")
                }
              }}
              onBlur={() => {
                setSessionCardState("default")
                setSessionTitleInput("")
              }}
            />
            <button
              type="button"
              className="icon-button confirm-btn"
              title="Save title"
              onMouseDown={(e) => e.preventDefault()}
              onClick={submitRename}
            >
              <MdDone />
            </button>
            <button
              type="button"
              className="icon-button"
              title="Cancel"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setSessionCardState("default")
                setSessionTitleInput("")
              }}
            >
              <MdClose />
            </button>
          </div>
        ) : (
          <div className="session-info">
            <div className="title" title={session.title}>
              {session.title}
            </div>
            {hasBadges && (
              <div className="status-badges">
                {session.main && (
                  <span
                    className="status-chip main"
                    title="Main Session"
                    aria-label="Main Session"
                  >
                    <MdPushPin />
                  </span>
                )}
                {session.freeze && (
                  <span
                    className="status-chip freeze"
                    title="Frozen"
                    aria-label="Frozen"
                  >
                    <FaSnowflake />
                  </span>
                )}
                {session.isOpen && (
                  <span
                    className="status-chip open"
                    title={`Open in window #${session.windowId}`}
                    aria-label="Open"
                  >
                    <span className="dot" />
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        <div className="card-actions">
          <button
            type="button"
            className="icon-button"
            title="View tabs"
            aria-label={`View tabs in ${session.title}`}
            onClick={(e) => {
              e.stopPropagation()
              nav(`/session/${session.id}`)
            }}
          >
            <MdListAlt />
          </button>

          <button
            ref={triggerRef}
            type="button"
            className="icon-button"
            title="Session actions"
            aria-label={`Actions for ${session.title}`}
            popoverTarget={menuId}
            onClick={(e) => e.stopPropagation()}
          >
            <MdMoreVert />
          </button>
        </div>
      </div>

      <div
        ref={popoverRef}
        id={menuId}
        popover="auto"
        className="session-action-popover"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="popover-header">
          <span className={`popover-dot color-${session.colorCode}`} />
          <span className="popover-title">{session.title}</span>
        </div>

        <button
          type="button"
          className="popover-item"
          onClick={(e) => {
            closePopover()
            sessionClickHandler(session, e)
          }}
        >
          <BiWindowOpen />
          <span>{session.isOpen ? "Focus Window" : "Open Window"}</span>
        </button>

        {session.isOpen && actions.window.checkId(session.windowId) && (
          <button
            type="button"
            className="popover-item"
            onClick={() => {
              closePopover()
              setShowCloseConfirm(true)
            }}
          >
            <MdClose />
            <span>Close Window</span>
          </button>
        )}

        <button
          type="button"
          className="popover-item"
          onClick={() => {
            closePopover()
            actions.session.openSessionsPage({ sessionId: session.id })
          }}
        >
          <MdOpenInNew />
          <span>Open in Workspace</span>
        </button>

        <button
          type="button"
          className="popover-item"
          onClick={() => {
            closePopover()
            setSessionTitleInput(session.title)
            setSessionCardState("title-edit")
          }}
        >
          <MdOutlineEdit />
          <span>Rename</span>
        </button>

        <button
          type="button"
          className={`popover-item ${session.main ? "active" : ""}`}
          onClick={() => {
            closePopover()
            mainButtonClickHandler(session.id)
          }}
        >
          {session.main ? <MdPushPin /> : <MdOutlinePushPin />}
          <span className="popover-item-text">
            <span className="popover-item-label">
              {session.main ? "Unpin Main" : "Pin as Main"}
            </span>
            <span className="popover-item-desc">
              Auto-opens on browser startup
            </span>
          </span>
          {session.main && <MdCheck className="check-icon" />}
        </button>

        <button
          type="button"
          className={`popover-item ${session.freeze ? "active" : ""}`}
          onClick={handleToggleFreeze}
        >
          <FaSnowflake />
          <span className="popover-item-text">
            <span className="popover-item-label">
              {session.freeze ? "Unfreeze" : "Freeze Auto-Save"}
            </span>
            <span className="popover-item-desc">
              Lock saved tabs from changes
            </span>
          </span>
          {session.freeze && <MdCheck className="check-icon" />}
        </button>

        <div className="popover-divider" />

        <div className="popover-colors">
          <span className="colors-label">Color</span>
          <div className="color-swatches">
            {Array.from({ length: NUMBER_OF_COLOR_CODES }, (_, i) => i + 1).map(
              (code) => (
                <button
                  key={code}
                  type="button"
                  className={`color-swatch color-${code} ${
                    session.colorCode === code ? "selected" : ""
                  }`}
                  title={COLOR_LABELS[code] || `Color ${code}`}
                  aria-label={`Set color to ${COLOR_LABELS[code] || code}`}
                  onClick={() => handleColorSelect(code)}
                >
                  {session.colorCode === code && <MdCheck />}
                </button>
              )
            )}
          </div>
        </div>

        <div className="popover-divider" />

        <button
          type="button"
          className="popover-item danger"
          onClick={() => {
            closePopover()
            setSessionCardState("delete-confirmation")
          }}
        >
          <MdOutlineDelete />
          <span>Delete Session</span>
        </button>
      </div>

      <ConfirmDialog
        open={showCloseConfirm}
        title="Close Window"
        message={
          session.freeze ? (
            <>
              Close the open window for &quot;<strong>{session.title}</strong>
              &quot;? This session is frozen, so any unsaved tab changes in that
              window won&apos;t be saved.
            </>
          ) : (
            <>
              Close the open window for &quot;<strong>{session.title}</strong>
              &quot;? Your <strong>{session.tabs.length}</strong> tab
              {session.tabs.length === 1 ? "" : "s"} are saved in Flow and can
              be reopened anytime.
            </>
          )
        }
        confirmLabel="Close Window"
        variant="danger"
        onCancel={() => setShowCloseConfirm(false)}
        onConfirm={async () => {
          setShowCloseConfirm(false)
          if (actions.window.checkId(session.windowId)) {
            await actions.window.close(session.windowId)
          }
        }}
      />
    </div>
  )
}

export default SessionCard
