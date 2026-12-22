import { useEffect, useRef, useState, type CSSProperties } from "react"
import { BiWindowOpen } from "react-icons/bi"
import { FaSnowflake } from "react-icons/fa"
import {
  MdAdd,
  MdCheck,
  MdChecklist,
  MdClose,
  MdDone,
  MdGridView,
  MdOutlineDelete,
  MdOutlineEdit,
  MdOutlinePushPin,
  MdPushPin,
  MdViewList
} from "react-icons/md"
import { NUMBER_OF_COLOR_CODES } from "~utils/constants"
import type { Session } from "~utils/types"
import "./Toolbar.scss"

interface ToolbarProps {
  session?: Session
  onRenameSession?: (id: string, newTitle: string) => Promise<void>
  onColorChange?: (id: string, colorCode: number) => Promise<void>
  onCreateGroup?: () => void
  onToggleMain?: () => void
  onToggleFreeze?: () => void
  onOpenSession?: () => void
  onCloseSessionWindow?: () => void
  onDeleteSession?: () => void
  isSelectMode?: boolean
  onToggleSelectMode?: () => void
  viewMode?: "grid" | "list"
  onToggleViewMode?: () => void
  onChangeViewMode?: (mode: "grid" | "list") => void
}

const COLOR_LABELS: Record<number, string> = {
  1: "Coral",
  2: "Green",
  3: "Blue",
  4: "Purple",
  5: "Yellow"
}

const SESSION_ACCENT_COLORS: Record<number, string> = {
  1: "#fb7185",
  2: "#4ade80",
  3: "#60a5fa",
  4: "#c084fc",
  5: "#facc15"
}

const Toolbar = ({
  session,
  onRenameSession,
  onColorChange,
  onCreateGroup,
  onToggleMain,
  onToggleFreeze,
  onOpenSession,
  onCloseSessionWindow,
  onDeleteSession,
  isSelectMode,
  onToggleSelectMode,
  viewMode = "grid",
  onToggleViewMode,
  onChangeViewMode
}: ToolbarProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editedTitle, setEditedTitle] = useState("")
  const [showColorPicker, setShowColorPicker] = useState(false)
  const colorPickerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!showColorPicker) return

    const handleClickOutside = (event: MouseEvent) => {
      if (
        colorPickerRef.current &&
        !colorPickerRef.current.contains(event.target as Node)
      ) {
        setShowColorPicker(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowColorPicker(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [showColorPicker])

  if (!session) return null

  const startEditing = () => {
    setEditedTitle(session.title)
    setIsEditing(true)
  }

  const handleSaveTitle = async () => {
    if (editedTitle.trim() && onRenameSession) {
      await onRenameSession(session.id, editedTitle.trim())
    }
    setIsEditing(false)
  }

  const setView = (next: "grid" | "list") => {
    if (onChangeViewMode) {
      onChangeViewMode(next)
    } else if (viewMode !== next) {
      onToggleViewMode?.()
    }
  }

  const accentColor =
    SESSION_ACCENT_COLORS[session.colorCode] || "var(--primary-color)"

  return (
    <div
      className="toolbar-container"
      style={{ "--session-accent": accentColor } as CSSProperties}
    >
      <div className="toolbar-session-row">
        <div className="session-identity">
          <div className="color-picker-wrapper" ref={colorPickerRef}>
            <button
              type="button"
              className={`color-badge color-${session.colorCode}`}
              title="Change session color"
              aria-label="Change session color"
              aria-expanded={showColorPicker}
              onClick={() => setShowColorPicker((v) => !v)}
            />
            {showColorPicker && (
              <div className="color-picker-popover" role="menu">
                {Array.from(
                  { length: NUMBER_OF_COLOR_CODES },
                  (_, i) => i + 1
                ).map((code) => (
                  <button
                    key={code}
                    type="button"
                    className={`color-swatch color-${code} ${
                      session.colorCode === code ? "active" : ""
                    }`}
                    title={COLOR_LABELS[code] || `Color ${code}`}
                    aria-label={`Set color to ${COLOR_LABELS[code] || code}`}
                    onClick={() => {
                      onColorChange?.(session.id, code)
                      setShowColorPicker(false)
                    }}
                  >
                    {session.colorCode === code && <MdCheck />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="identity-text">
            {isEditing ? (
              <div className="inline-title-editor">
                <input
                  autoFocus
                  type="text"
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveTitle()
                    if (e.key === "Escape") setIsEditing(false)
                  }}
                />
                <button
                  type="button"
                  className="editor-btn confirm"
                  onClick={handleSaveTitle}
                  title="Save title"
                >
                  <MdDone />
                </button>
                <button
                  type="button"
                  className="editor-btn cancel"
                  onClick={() => setIsEditing(false)}
                  title="Cancel"
                >
                  <MdClose />
                </button>
              </div>
            ) : (
              <div className="title-display-area" onDoubleClick={startEditing}>
                <span className="session-title" title={session.title}>
                  {session.title}
                </span>
                <button
                  type="button"
                  className="title-edit-btn"
                  title="Rename session"
                  aria-label="Rename session"
                  onClick={startEditing}
                >
                  <MdOutlineEdit />
                </button>
              </div>
            )}

            <div className="session-meta-row">
              {session.isOpen ? (
                <span
                  className="meta-status open"
                  title={`Open in Window #${session.windowId}`}
                >
                  <span className="status-dot" />
                  Open
                </span>
              ) : (
                <span className="meta-status closed">Closed</span>
              )}
              <span className="meta-sep" aria-hidden="true">
                ·
              </span>
              <span className="meta-item">
                {session.tabs.length} tab{session.tabs.length === 1 ? "" : "s"}
              </span>
              {session.groups && session.groups.length > 0 && (
                <>
                  <span className="meta-sep" aria-hidden="true">
                    ·
                  </span>
                  <span className="meta-item">
                    {session.groups.length} group
                    {session.groups.length === 1 ? "" : "s"}
                  </span>
                </>
              )}
              {session.freeze && (
                <>
                  <span className="meta-sep" aria-hidden="true">
                    ·
                  </span>
                  <span className="meta-item frozen-hint">
                    Auto-save paused
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="session-actions-group">
          <div className="utility-actions">
            {onCreateGroup && (
              <button
                type="button"
                className="utility-btn"
                onClick={onCreateGroup}
                title="Create a new Tab Group"
              >
                <MdAdd />
                <span>New Group</span>
              </button>
            )}

            <button
              type="button"
              className={`utility-btn ${session.main ? "pinned" : ""}`}
              onClick={onToggleMain}
              title={
                session.main ? "Unpin Main Session" : "Pin as Main Session"
              }
            >
              {session.main ? <MdPushPin /> : <MdOutlinePushPin />}
              <span>Main</span>
            </button>

            <button
              type="button"
              className={`utility-btn ${session.freeze ? "frozen" : ""}`}
              onClick={onToggleFreeze}
              title={
                session.freeze
                  ? "Unfreeze Session (Auto-updates enabled)"
                  : "Freeze Session (Prevent auto-updates)"
              }
            >
              <FaSnowflake />
              <span>{session.freeze ? "Frozen" : "Freeze"}</span>
            </button>

            <button
              type="button"
              className={`utility-btn ${isSelectMode ? "active" : ""}`}
              onClick={onToggleSelectMode}
              title={
                isSelectMode ? "Exit Select Mode" : "Select Multiple Tabs"
              }
            >
              <MdChecklist />
              <span>Select</span>
            </button>

            {session.isOpen && onCloseSessionWindow && (
              <button
                type="button"
                className="utility-btn"
                onClick={onCloseSessionWindow}
                title="Close Session Window"
              >
                <MdClose />
                <span>Close</span>
              </button>
            )}

            {onDeleteSession && (
              <button
                type="button"
                className="utility-btn icon-only delete-btn"
                onClick={onDeleteSession}
                title="Delete Session"
                aria-label="Delete Session"
              >
                <MdOutlineDelete />
              </button>
            )}
          </div>

          <span className="toolbar-divider" aria-hidden="true" />

          <div
            className="view-segmented-control"
            role="group"
            aria-label="View mode"
          >
            <button
              type="button"
              className={`segment-btn ${viewMode === "grid" ? "active" : ""}`}
              onClick={() => setView("grid")}
              title="Switch to Grid View"
              aria-label="Switch to Grid View"
              aria-pressed={viewMode === "grid"}
            >
              <MdGridView />
            </button>
            <button
              type="button"
              className={`segment-btn ${viewMode === "list" ? "active" : ""}`}
              onClick={() => setView("list")}
              title="Switch to List View"
              aria-label="Switch to List View"
              aria-pressed={viewMode === "list"}
            >
              <MdViewList />
            </button>
          </div>

          <button
            type="button"
            className="primary-cta-btn"
            onClick={onOpenSession}
            title={session.isOpen ? "Focus Window" : "Open Session Window"}
          >
            <BiWindowOpen />
            <span>{session.isOpen ? "Focus Window" : "Open Window"}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Toolbar
