import { useState } from "react"
import { FaSnowflake } from "react-icons/fa"
import { MdHistory, MdOpenInNew, MdPushPin } from "react-icons/md"
import isFirefox from "~utils/isFirefox"

type FeatureKey = "main" | "freeze" | "workspace"

const PowerControlsStep = () => {
  const [activeFeature, setActiveFeature] = useState<FeatureKey>("main")
  const firefox = isFirefox()

  const features: {
    key: FeatureKey
    title: string
    desc: string
    icon: typeof MdPushPin
  }[] = [
    {
      key: "main",
      title: "Pin as Main",
      desc: "Auto-opens this session every time you launch your browser.",
      icon: MdPushPin
    },
    {
      key: "freeze",
      title: "Freeze Auto-Save",
      desc: "Locks a session's saved tabs so you can browse freely in its window without overwriting what you saved.",
      icon: FaSnowflake
    },
    {
      key: "workspace",
      title: "Workspace & Local Backups",
      desc: firefox
        ? "Use the full-screen Workspace for drag-and-drop, bulk actions, and cross-session search. Everything stays 100% local with automatic backups."
        : "Use the full-screen Workspace for Tab Groups (Chrome), drag-and-drop, bulk actions, and cross-session search. Everything stays 100% local with automatic backups.",
      icon: MdOpenInNew
    }
  ]

  return (
    <>
      <div className="step-heading">
        <span className="step-eyebrow">Power Controls</span>
        <h1 className="step-title">Controls at a glance</h1>
        <p className="step-subtitle">
          Click any feature below to see where it lives on a Flow session card.
        </p>
      </div>

      <div className="power-preview-stage">
        <div className="power-mock-card">
          <span className="mock-tab-count color-2">8</span>
          <span className="power-card-title">Work</span>
          <div className="power-chips">
            <span
              className={`power-chip main ${
                activeFeature === "main" ? "highlighted" : ""
              }`}
              title="Main Session"
              aria-label="Main Session"
            >
              <MdPushPin />
            </span>
            <span
              className={`power-chip freeze ${
                activeFeature === "freeze" ? "highlighted" : ""
              }`}
              title="Frozen"
              aria-label="Frozen"
            >
              <FaSnowflake />
            </span>
            <span
              className={`power-chip workspace ${
                activeFeature === "workspace" ? "highlighted" : ""
              }`}
              title="Workspace & Backups"
              aria-label="Workspace and Backups"
            >
              <MdHistory />
            </span>
            <span className="power-chip open" title="Open" aria-label="Open">
              <span className="dot" />
            </span>
          </div>
        </div>
      </div>

      <div className="power-features-grid">
        {features.map((feat) => {
          const Icon = feat.icon
          const isActive = activeFeature === feat.key
          return (
            <button
              key={feat.key}
              type="button"
              className={`power-feature-card ${feat.key} ${
                isActive ? "active" : ""
              }`}
              aria-pressed={isActive}
              onClick={() => setActiveFeature(feat.key)}
            >
              <span className="feature-icon" aria-hidden="true">
                <Icon />
              </span>
              <span className="feature-title">{feat.title}</span>
              <span className="feature-desc">{feat.desc}</span>
            </button>
          )
        })}
      </div>
    </>
  )
}

export default PowerControlsStep
