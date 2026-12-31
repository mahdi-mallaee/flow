import {
  MdCheck,
  MdDashboard,
  MdExtension,
  MdPushPin,
  MdViewSidebar,
  MdWebAsset
} from "react-icons/md"
import actions from "~actions"
import Logo from "~components/Logo"
import useSettings from "~hooks/useSettings"
import store from "~store"
import isFirefox from "~utils/isFirefox"
import { DefaultAction, Theme } from "~utils/types"

const THEME_OPTIONS: {
  value: Theme
  label: string
  bg: string
  accent: string
  bar: string
}[] = [
  {
    value: Theme.osDefault,
    label: "System",
    bg: "linear-gradient(135deg, #f6f7f9 50%, #0f1217 50%)",
    accent: "#84cc16",
    bar: "#22e3d8"
  },
  {
    value: Theme.light,
    label: "Light",
    bg: "#f6f7f9",
    accent: "#84cc16",
    bar: "#9ca3af"
  },
  {
    value: Theme.dark,
    label: "Dark",
    bg: "#0f1217",
    accent: "#22e3d8",
    bar: "#4b5563"
  },
  {
    value: Theme.deepBlue,
    label: "Deep Blue",
    bg: "#071722",
    accent: "#4f86ff",
    bar: "#3b6583"
  },
  {
    value: Theme.magicalPurple,
    label: "Purple",
    bg: "#f7f5fd",
    accent: "#8b3dff",
    bar: "#a78bfa"
  }
]

const SetupStep = () => {
  const settings = useSettings()
  const firefox = isFirefox()
  const supportsSidePanel = Boolean(chrome.sidePanel)

  const actionOptions = [
    {
      value: DefaultAction.popup,
      title: "Popup",
      desc: "Quick switcher right from your toolbar for everyday browsing.",
      icon: MdWebAsset
    },
    {
      value: DefaultAction.sessionManager,
      title: "Workspace",
      desc: firefox
        ? "Full-screen manager with drag-and-drop and cross-session search."
        : "Full-screen manager with Tab Groups, drag-and-drop, and search.",
      icon: MdDashboard
    },
    ...(supportsSidePanel
      ? [
          {
            value: DefaultAction.sidepanel,
            title: "Side Panel",
            desc: "Always-visible vertical sidebar alongside your active tab.",
            icon: MdViewSidebar
          }
        ]
      : [])
  ]

  const handleThemeSelect = async (theme: Theme) => {
    await store.settings.set({ theme })
  }

  const handleActionSelect = async (defaultAction: DefaultAction) => {
    await store.settings.set({ defaultAction })
    await actions.background.syncActionBehavior()
  }

  return (
    <>
      <div className="step-heading">
        <span className="step-eyebrow">Quick Setup</span>
        <h1 className="step-title">Pin Flow &amp; make it yours</h1>
        <p className="step-subtitle">
          Pick your look and how Flow opens. Changes apply immediately and can
          be tweaked anytime in Settings.
        </p>
      </div>

      <div className="setup-grid">
        <div className="pin-tip-card">
          <div className="pin-tip-copy">
            <strong>Pin Flow to your toolbar</strong>
            <span>
              {firefox
                ? "Click the Extensions icon in Firefox's toolbar, click the gear next to Flow, and choose Pin to Toolbar."
                : "Click the puzzle icon in Chrome's toolbar, then click the pin next to Flow."}
            </span>
          </div>
          <div className="toolbar-mockup" aria-hidden="true">
            <span className="tool-icon">
              <MdExtension />
            </span>
            <span className="tool-arrow">&rarr;</span>
            <span className="tool-icon pin-active">
              <MdPushPin />
            </span>
            <span className="tool-arrow">&rarr;</span>
            <span className="tool-icon flow-badge">
              <Logo />
            </span>
          </div>
        </div>

        <div className="setup-section">
          <span id="theme-picker-label" className="setup-label">
            Theme
          </span>
          <div
            className="theme-swatches-grid"
            role="radiogroup"
            aria-labelledby="theme-picker-label"
          >
            {THEME_OPTIONS.map((opt) => {
              const selected = settings.theme === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`theme-card ${selected ? "selected" : ""}`}
                  onClick={() => handleThemeSelect(opt.value)}
                >
                  <span
                    className="theme-preview"
                    style={{ background: opt.bg }}
                    aria-hidden="true"
                  >
                    <span
                      className="preview-accent"
                      style={{ backgroundColor: opt.accent }}
                    />
                    <span
                      className="preview-bar"
                      style={{ backgroundColor: opt.bar }}
                    />
                  </span>
                  <span>{opt.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="setup-section">
          <span id="action-picker-label" className="setup-label">
            Toolbar click action
          </span>
          <div
            className="action-options-grid"
            role="radiogroup"
            aria-labelledby="action-picker-label"
          >
            {actionOptions.map((opt) => {
              const Icon = opt.icon
              const selected = settings.defaultAction === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`option-card ${selected ? "selected" : ""}`}
                  onClick={() => handleActionSelect(opt.value)}
                >
                  <div className="option-card-top">
                    <Icon className="option-icon" aria-hidden="true" />
                    {selected && (
                      <MdCheck className="option-check" aria-hidden="true" />
                    )}
                  </div>
                  <span className="option-title">{opt.title}</span>
                  <span className="option-desc">{opt.desc}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </>
  )
}

export default SetupStep
