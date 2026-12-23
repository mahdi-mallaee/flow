import { useState, type MouseEvent, type ReactNode } from "react"
import {
  MdCheck,
  MdClose,
  MdContentCopy,
  MdPublic,
  MdPushPin
} from "react-icons/md"
import { TAB_GROUP_COLORS } from "~utils/constants"
import type { Tab } from "~utils/types"
import "./TabCard.scss"

interface TabCardProps {
  tab: Tab
  title?: ReactNode
  url?: ReactNode
  groupName?: string
  groupColor?: string
  isSelected?: boolean
  isSelectMode?: boolean
  isDragging?: boolean
  isDragOver?: boolean
  onToggleSelect?: (tab: Tab) => void
  onClickHandler?: () => void
  onCloseHandler?: (tab: Tab, e: MouseEvent) => void
  viewMode?: "grid" | "list"
  onDragStart?: (e: React.DragEvent<HTMLDivElement>, tab: Tab) => void
  onDragEnd?: (e: React.DragEvent<HTMLDivElement>, tab: Tab) => void
  onDragOver?: (e: React.DragEvent<HTMLDivElement>, tab: Tab) => void
  onDragLeave?: (e: React.DragEvent<HTMLDivElement>, tab: Tab) => void
  onDrop?: (e: React.DragEvent<HTMLDivElement>, tab: Tab) => void
}

const formatTabDomain = (rawUrl?: string): string => {
  if (!rawUrl) return ""
  try {
    const parsed = new URL(rawUrl)
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.hostname.replace(/^www\./, "")
    }
    if (
      parsed.protocol === "chrome:" ||
      parsed.protocol === "edge:" ||
      parsed.protocol === "about:"
    ) {
      const target = `${parsed.hostname}${parsed.pathname}`.toLowerCase()
      if (target.includes("newtab")) return "New Tab"
      if (target.includes("settings")) return "Chrome Settings"
      if (target.includes("extensions")) return "Extensions"
      return rawUrl.replace(/\/$/, "")
    }
    if (
      parsed.protocol === "chrome-extension:" ||
      parsed.protocol === "moz-extension:"
    ) {
      return "Extension"
    }
    return rawUrl
  } catch {
    return rawUrl
  }
}

const resolveGroupColorHex = (color?: string): string | undefined => {
  if (!color) return undefined
  return TAB_GROUP_COLORS.find((c) => c.name === color)?.hex || color
}

const TabCard = ({
  tab,
  title,
  url,
  groupName,
  groupColor,
  isSelected = false,
  isSelectMode = false,
  isDragging = false,
  isDragOver = false,
  onToggleSelect,
  onClickHandler,
  onCloseHandler,
  viewMode = "grid",
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragLeave,
  onDrop
}: TabCardProps) => {
  const [iconError, setIconError] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleCopy = (e: MouseEvent) => {
    e.stopPropagation()
    if (tab.url) {
      navigator.clipboard.writeText(tab.url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }
  }

  const handleSelectClick = (e: MouseEvent) => {
    e.stopPropagation()
    if (onToggleSelect) {
      onToggleSelect(tab)
    }
  }

  const displayTitle = title || tab.title || tab.url || "Untitled Tab"
  const displayUrl = url ?? formatTabDomain(tab.url)
  const resolvedGroupColor = resolveGroupColorHex(groupColor)

  return (
    <div
      className={`tab-card ${viewMode} ${tab.pinned ? "pinned" : ""} ${
        isSelected ? "selected" : ""
      } ${isSelectMode ? "select-mode" : ""} ${isDragging ? "dragging" : ""} ${
        isDragOver ? "drag-over" : ""
      }`}
      draggable={!isSelectMode && !!onDragStart}
      onDragStart={(e) => onDragStart && onDragStart(e, tab)}
      onDragEnd={(e) => onDragEnd && onDragEnd(e, tab)}
      onDragOver={(e) => onDragOver && onDragOver(e, tab)}
      onDragLeave={(e) => onDragLeave && onDragLeave(e, tab)}
      onDrop={(e) => onDrop && onDrop(e, tab)}
      onClick={isSelectMode && onToggleSelect ? handleSelectClick : onClickHandler}
    >
      <div className="leading-visual">
        <div className="favicon-wrapper">
          {!iconError && tab.iconUrl ? (
            <img
              src={tab.iconUrl}
              alt=""
              onError={() => setIconError(true)}
              onLoad={(e) => {
                if (e.currentTarget.naturalWidth === 0) setIconError(true)
              }}
              loading="lazy"
            />
          ) : (
            <MdPublic className="fallback-favicon" />
          )}
        </div>

        <div
          className={`checkbox-wrapper ${isSelected ? "checked" : ""}`}
          onClick={handleSelectClick}
          title={isSelected ? "Deselect tab" : "Select tab"}
        >
          <div className="custom-checkbox">
            {isSelected && <MdCheck />}
          </div>
        </div>
      </div>

      <div className="info">
        <div className="title-row">
          <span
            className="title"
            title={typeof displayTitle === "string" ? displayTitle : undefined}
          >
            {displayTitle}
          </span>
        </div>
        <div className="meta-row">
          {groupName && (
            <span
              className="group-badge"
              style={{
                borderColor: resolvedGroupColor || "var(--outline-color)",
                color: resolvedGroupColor || "inherit"
              }}
              title={`Tab Group: ${groupName}`}
            >
              {groupName}
            </span>
          )}
          {tab.pinned && (
            <span className="pinned-badge" title="Pinned Tab">
              <MdPushPin className="pin-icon" />
              <span>Pinned</span>
            </span>
          )}
          <span className="url" title={tab.url || undefined}>
            {displayUrl}
          </span>
        </div>
      </div>

      <div className="tab-actions">
        <button
          type="button"
          className={`tab-action-btn copy-btn ${copied ? "copied" : ""}`}
          title={copied ? "Copied!" : "Copy URL"}
          aria-label={copied ? "Copied URL" : "Copy URL"}
          onClick={handleCopy}
        >
          {copied ? <MdCheck /> : <MdContentCopy />}
        </button>

        {onCloseHandler && (
          <button
            type="button"
            className="tab-action-btn close-btn"
            title="Remove Tab"
            aria-label="Remove Tab"
            onClick={(e) => onCloseHandler(tab, e)}
          >
            <MdClose />
          </button>
        )}
      </div>
    </div>
  )
}

export default TabCard
