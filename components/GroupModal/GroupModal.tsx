import { useEffect, useState } from "react"
import {
  MdCheck,
  MdClose,
  MdDone,
  MdLayersClear,
  MdOutlineDelete
} from "react-icons/md"
import { TAB_GROUP_COLORS } from "~utils/constants"
import type { TabGroup } from "~utils/types"
import "./GroupModal.scss"

interface GroupModalProps {
  isOpen: boolean
  onClose: () => void
  mode: "create" | "edit"
  initialGroup?: TabGroup | null
  selectedTabsCount?: number
  onSave: (data: {
    title: string
    color: TabGroup["color"]
  }) => Promise<void> | void
  onUngroup?: () => Promise<void> | void
  onDeleteGroupAndTabs?: () => Promise<void> | void
}

const GroupModal = ({
  isOpen,
  onClose,
  mode,
  initialGroup,
  selectedTabsCount = 0,
  onSave,
  onUngroup,
  onDeleteGroupAndTabs
}: GroupModalProps) => {
  const [title, setTitle] = useState("")
  const [color, setColor] = useState<TabGroup["color"]>("blue")
  const [confirmAction, setConfirmAction] = useState<
    "none" | "ungroup" | "delete"
  >("none")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setTitle(initialGroup?.title || "")
      setColor(initialGroup?.color || "blue")
      setConfirmAction("none")
      setLoading(false)
    }
  }, [isOpen, initialGroup])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleSave = async () => {
    setLoading(true)
    try {
      await onSave({ title: title.trim(), color })
      onClose()
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmUngroup = async () => {
    if (!onUngroup) return
    setLoading(true)
    try {
      await onUngroup()
      onClose()
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!onDeleteGroupAndTabs) return
    setLoading(true)
    try {
      await onDeleteGroupAndTabs()
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content group-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <span className="modal-title">
            {confirmAction === "ungroup"
              ? "Ungroup Tabs"
              : confirmAction === "delete"
              ? "Delete Group & Tabs"
              : mode === "create"
              ? "Create Tab Group"
              : "Edit Tab Group"}
          </span>
          <button className="modal-close-btn" onClick={onClose}>
            <MdClose />
          </button>
        </div>

        {confirmAction === "ungroup" ? (
          <div className="modal-body confirm-view">
            <p>
              Are you sure you want to ungroup all tabs in &quot;
              <strong>{initialGroup?.title || "this group"}</strong>&quot;?
            </p>
            <p className="subtext">
              The tabs will remain open and will become ungrouped tabs.
            </p>
            <div className="modal-actions">
              <button
                className="modal-btn cancel"
                onClick={() => setConfirmAction("none")}
                disabled={loading}
              >
                Back
              </button>
              <button
                className="modal-btn confirm-btn"
                onClick={handleConfirmUngroup}
                disabled={loading}
              >
                <MdLayersClear />
                <span>Ungroup Tabs</span>
              </button>
            </div>
          </div>
        ) : confirmAction === "delete" ? (
          <div className="modal-body confirm-view">
            <p>
              Are you sure you want to delete &quot;
              <strong>{initialGroup?.title || "this group"}</strong>&quot; and
              close all its tabs?
            </p>
            <p className="subtext danger-text">
              This will remove all tabs inside this group permanently.
            </p>
            <div className="modal-actions">
              <button
                className="modal-btn cancel"
                onClick={() => setConfirmAction("none")}
                disabled={loading}
              >
                Back
              </button>
              <button
                className="modal-btn danger"
                onClick={handleConfirmDelete}
                disabled={loading}
              >
                <MdOutlineDelete />
                <span>Delete Group & Tabs</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="modal-body form-view">
              <div className="form-group">
                <label className="form-label" htmlFor="group-name-input">
                  Group Name
                </label>
                <input
                  id="group-name-input"
                  className="group-name-input"
                  type="text"
                  placeholder="Enter group name..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={30}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSave()
                    }
                  }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Color</label>
                <div className="color-palette">
                  {TAB_GROUP_COLORS.map((c) => {
                    const isSelected = color === c.name
                    return (
                      <button
                        key={c.name}
                        type="button"
                        className={`color-swatch ${isSelected ? "selected" : ""}`}
                        style={{ backgroundColor: c.hex }}
                        onClick={() => setColor(c.name)}
                        title={c.label}
                      >
                        {isSelected && <MdCheck className="check-icon" />}
                      </button>
                    )
                  })}
                </div>
              </div>

              {mode === "create" && selectedTabsCount > 0 && (
                <div className="group-info-hint">
                  Will group {selectedTabsCount} selected tab
                  {selectedTabsCount === 1 ? "" : "s"}.
                </div>
              )}

              {mode === "edit" && (
                <div className="danger-actions-row">
                  <button
                    type="button"
                    className="danger-link-btn"
                    onClick={() => setConfirmAction("ungroup")}
                  >
                    <MdLayersClear />
                    <span>Ungroup Tabs</span>
                  </button>
                  <button
                    type="button"
                    className="danger-link-btn danger"
                    onClick={() => setConfirmAction("delete")}
                  >
                    <MdOutlineDelete />
                    <span>Delete Group</span>
                  </button>
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="modal-btn cancel"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="button"
                className="modal-btn primary-btn"
                onClick={handleSave}
                disabled={loading}
              >
                <MdDone />
                <span>{mode === "create" ? "Create Group" : "Save Changes"}</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default GroupModal
