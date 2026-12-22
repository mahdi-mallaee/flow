import { useEffect, useRef, useState } from "react"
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
}

const COLOR_LABELS: Record<number, string> = {
  1: "Coral",
  2: "Green",
  3: "Blue",
  4: "Purple",
  5: "Yellow"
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
  onToggleViewMode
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

  return (
    <div className="toolbar-container">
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
                onClick={startEditing}
              >
                <MdOutlineEdit />
              </button>
            </div>
          )}

          <div className="session-meta-tags">
            <span className="meta-tag">
              {session.tabs.length} tab{session.tabs.length === 1 ? "" : "s"}
            </span>
            {session.groups && session.groups.length > 0 && (
              <span className="meta-tag">
                {session.groups.length} group
                {session.groups.length === 1 ? "" : "s"}
              </span>
            )}
            {session.isOpen ? (
              <span
                className="meta-tag status-open"
                title={`Open in Window #${session.windowId}`}
              >
                <span className="status-dot" />
                Open
              </span>
            ) : (
              <span className="meta-tag status-closed">Closed</span>
            )}
          </div>
        </div>

        <div className="session-actions-group">
          <button
            type="button"
            className="action-pill-btn open-btn"
            onClick={onOpenSession}
            title={session.isOpen ? "Focus Window" : "Open Session Window"}
          >
            <BiWindowOpen />
            <span>{session.isOpen ? "Focus Window" : "Open Window"}</span>
          </button>

          {session.isOpen && onCloseSessionWindow && (
            <button
              type="button"
              className="action-pill-btn close-window-btn"
              onClick={onCloseSessionWindow}
              title="Close Session Window"
            >
              <MdClose />
              <span>Close Window</span>
            </button>
          )}

          {onCreateGroup && (
            <button
              type="button"
              className="action-pill-btn new-group-btn"
              onClick={onCreateGroup}
              title="Create a new Tab Group"
            >
              <MdAdd />
              <span>New Group</span>
            </button>
          )}

          <button
            type="button"
            className={`action-pill-btn ${session.main ? "pinned" : ""}`}
            onClick={onToggleMain}
            title={session.main ? "Unpin Main Session" : "Pin as Main Session"}
          >
            {session.main ? <MdPushPin /> : <MdOutlinePushPin />}
            <span>Main</span>
          </button>

          <button
            type="button"
            className={`action-pill-btn freeze-btn ${
              session.freeze ? "frozen" : ""
            }`}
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

          {onDeleteSession && (
            <button
              type="button"
              className="action-pill-btn delete-btn"
              onClick={onDeleteSession}
              title="Delete Session"
              aria-label="Delete Session"
            >
              <MdOutlineDelete />
            </button>
          )}

          <span className="toolbar-divider" aria-hidden="true" />

          <button
            type="button"
            className={`view-btn ${isSelectMode ? "active" : ""}`}
            onClick={onToggleSelectMode}
            title={isSelectMode ? "Exit Select Mode" : "Select Multiple Tabs"}
          >
            <MdChecklist />
            <span>Select</span>
          </button>

          <button
            type="button"
            className="view-btn"
            onClick={onToggleViewMode}
            title={
              viewMode === "grid"
                ? "Switch to List View"
                : "Switch to Grid View"
            }
          >
            {viewMode === "grid" ? <MdViewList /> : <MdGridView />}
            <span>{viewMode === "grid" ? "List" : "Grid"}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Toolbar
