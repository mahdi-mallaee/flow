import { useState, type ReactNode } from "react"
import { MdCheck, MdPublic } from "react-icons/md"
import faviconURL from "~utils/faviconUrl"
import isFirefox from "~utils/isFirefox"
import type { Tab } from "~utils/types"
import "./TabItem.scss"

interface TabItemProps {
  tab: Tab
  onClick: () => void
  selected?: boolean
  onToggleSelect?: () => void
  titleNode?: ReactNode
  urlNode?: ReactNode
}

const TabItem = ({
  tab,
  onClick,
  selected = false,
  onToggleSelect,
  titleNode,
  urlNode
}: TabItemProps) => {
  const [iconError, setIconError] = useState(false)
  const iconSrc = isFirefox() ? tab.iconUrl : faviconURL(tab.url)

  return (
    <div
      className={`tab-item ${selected ? "selected" : ""}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onClick()
        }
      }}
    >
      {onToggleSelect && (
        <button
          type="button"
          className={`tab-select-checkbox ${selected ? "checked" : ""}`}
          aria-label={selected ? "Deselect tab" : "Select tab"}
          aria-pressed={selected}
          onClick={(e) => {
            e.stopPropagation()
            onToggleSelect()
          }}
        >
          {selected && <MdCheck />}
        </button>
      )}

      <span className="tab-favicon">
        {!iconError && iconSrc ? (
          <img
            src={iconSrc}
            alt=""
            onError={() => setIconError(true)}
            loading="lazy"
          />
        ) : (
          <MdPublic aria-hidden="true" />
        )}
      </span>

      <div className="tab-details-container">
        <div className="title">
          {titleNode ?? (tab.title || tab.url || "Untitled Tab")}
        </div>
        <div className="url">{urlNode ?? tab.url}</div>
      </div>
    </div>
  )
}

export default TabItem
