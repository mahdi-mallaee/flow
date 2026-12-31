import useSettings from "~hooks/useSettings"
import store from "~store"

const SwitchingStep = () => {
  const settings = useSettings()
  const isZenMode = settings.openSessionInCurrentWindow

  const handleSelectMode = async (zenMode: boolean) => {
    await store.settings.set({ openSessionInCurrentWindow: zenMode })
  }

  return (
    <>
      <div className="step-heading">
        <span className="step-eyebrow">Switching Style</span>
        <h1 className="step-title">Choose how sessions open</h1>
        <p className="step-subtitle">
          Pick the workflow that fits how you browse. You can switch modes
          anytime in Settings.
        </p>
      </div>

      <div
        className="switching-grid"
        role="radiogroup"
        aria-label="Session switching mode"
      >
        <button
          type="button"
          role="radio"
          aria-checked={!isZenMode}
          className={`switching-card ${!isZenMode ? "selected" : ""}`}
          onClick={() => handleSelectMode(false)}
        >
          <div className="switching-diagram" aria-hidden="true">
            <div className="mini-win">
              <div className="mini-win-head">
                <span className="active-pill" />
                <span />
              </div>
              <div className="mini-win-body">Work</div>
            </div>
            <div className="mini-win accent">
              <div className="mini-win-head">
                <span className="active-pill" />
                <span />
              </div>
              <div className="mini-win-body">Personal</div>
            </div>
          </div>

          <div className="switching-card-header">
            <span className="switching-title">Multi-Window</span>
            <span className="switching-badge">Default</span>
          </div>
          <span className="switching-desc">
            Each session opens in its own dedicated window. Great for
            side-by-side contexts or multiple monitors.
          </span>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={isZenMode}
          className={`switching-card ${isZenMode ? "selected" : ""}`}
          onClick={() => handleSelectMode(true)}
        >
          <div className="switching-diagram" aria-hidden="true">
            <div className="mini-win wide accent">
              <div className="mini-win-head">
                <span className="active-pill" />
                <span />
                <span />
              </div>
              <div className="mini-win-body">Work &harr; Personal</div>
            </div>
          </div>

          <div className="switching-card-header">
            <span className="switching-title">Zen Mode</span>
            <span className="switching-badge">Focused</span>
          </div>
          <span className="switching-desc">
            Clicking a session swaps tabs right inside your current window. One
            clean window, zero clutter.
          </span>
        </button>
      </div>

      <div className="tip-note">
        <span>
          <strong>Pro tip:</strong> Hold <kbd>Ctrl</kbd> (or <kbd>Cmd</kbd> on
          Mac) while clicking any session to temporarily switch using the other
          mode.
        </span>
      </div>
    </>
  )
}

export default SwitchingStep
