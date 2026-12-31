import { useState } from "react"
import {
  MdAdd,
  MdArrowForward,
  MdClose,
  MdLayers,
  MdPublic,
  MdRefresh
} from "react-icons/md"

const PRESET_TABS = [
  "Project Roadmap",
  "Design System",
  "Sprint Board",
  "API Docs",
  "Team Notes"
]

const WelcomeStep = () => {
  const [tabs, setTabs] = useState<string[]>(PRESET_TABS.slice(0, 2))
  const [isWindowOpen, setIsWindowOpen] = useState(true)

  const handleAddTab = () => {
    if (tabs.length >= PRESET_TABS.length) return
    setTabs((prev) => [...prev, PRESET_TABS[prev.length]])
  }

  const handleToggleWindow = () => {
    setIsWindowOpen((prev) => !prev)
  }

  return (
    <>
      <div className="step-heading">
        <span className="step-eyebrow">Welcome to Flow</span>
        <h1 className="step-title">A session is a live browser window</h1>
        <p className="step-subtitle">
          Unlike static bookmarks, Flow keeps every saved window synced as you
          browse. Try opening a tab or closing the window below.
        </p>
      </div>

      <div className="demo-stage">
        <div className={`mock-window ${isWindowOpen ? "" : "closed"}`}>
          <div className="mock-window-bar">
            <span className="window-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="window-bar-title">
              {isWindowOpen ? "Browser Window" : "Window Closed"}
            </span>
          </div>

          <div className="mock-window-body">
            {isWindowOpen ? (
              tabs.map((title) => (
                <div key={title} className="mock-tab-row">
                  <MdPublic aria-hidden="true" />
                  <span>{title}</span>
                </div>
              ))
            ) : (
              <div className="mock-window-closed">
                <strong>Nothing was lost</strong>
                <span>
                  All {tabs.length} tabs remain safely saved in Flow and ready
                  to reopen anytime.
                </span>
              </div>
            )}
          </div>

          <div className="mock-window-actions">
            <button
              type="button"
              className="demo-action-btn"
              disabled={!isWindowOpen || tabs.length >= PRESET_TABS.length}
              onClick={handleAddTab}
            >
              <MdAdd aria-hidden="true" />
              <span>Open Tab</span>
            </button>

            <button
              type="button"
              className={`demo-action-btn ${isWindowOpen ? "danger" : ""}`}
              onClick={handleToggleWindow}
            >
              {isWindowOpen ? (
                <>
                  <MdClose aria-hidden="true" />
                  <span>Close Window</span>
                </>
              ) : (
                <>
                  <MdRefresh aria-hidden="true" />
                  <span>Reopen Window</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="demo-arrow" aria-hidden="true">
          <MdArrowForward />
          <span>Auto-synced</span>
        </div>

        <div className="mock-flow-panel">
          <span className="mock-panel-label">Saved in Flow</span>
          <div className={`mock-session-card ${isWindowOpen ? "is-open" : ""}`}>
            <span
              className="mock-tab-count color-3"
              aria-label={`${tabs.length} saved tabs`}
            >
              {tabs.length}
            </span>
            <div className="mock-session-meta">
              <span className="mock-session-title">Work</span>
              <span className="mock-session-status">
                {isWindowOpen ? "Open · auto-saving live" : "Closed · safely saved"}
              </span>
            </div>
            {isWindowOpen && (
              <span className="mock-open-dot" aria-label="Open" />
            )}
          </div>

          <div className="mock-saved-list">
            <span className="mock-saved-title">Synced tabs ({tabs.length})</span>
            {tabs.map((title) => (
              <div key={title} className="mock-saved-item">
                <MdPublic aria-hidden="true" />
                <span>{title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="callout-pill">
        <MdLayers aria-hidden="true" />
        <span>
          <strong>Unsaved Windows:</strong> Any open window that isn&apos;t
          tracked yet appears under <em>Unsaved Windows</em> in Flow so you can
          turn it into a session with one click.
        </span>
      </div>
    </>
  )
}

export default WelcomeStep
