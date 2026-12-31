import { useEffect, useMemo, useState } from "react"
import { MdCheck, MdCheckCircle, MdPublic, MdTab } from "react-icons/md"
import actions from "~actions"
import ToggleSwitch from "~components/ToggleSwitch"
import useSessions from "~hooks/useSessions"
import store from "~store"
import { INPUT_MAX_LENGTH, NUMBER_OF_COLOR_CODES } from "~utils/constants"

const QUICK_NAMES = ["Work", "Personal", "Research", "Daily"]

const COLOR_LABELS: Record<number, string> = {
  1: "Coral",
  2: "Green",
  3: "Blue",
  4: "Purple",
  5: "Yellow"
}

interface FirstSessionStepProps {
  onComplete: (result: {
    createdSessionId?: string
    createdSessionTitle?: string
  }) => void
}

const FirstSessionStep = ({ onComplete }: FirstSessionStepProps) => {
  const sessions = useSessions()
  const [currentWindowId, setCurrentWindowId] = useState<number>(-1)
  const [windowTabs, setWindowTabs] = useState<chrome.tabs.Tab[]>([])
  const [sessionName, setSessionName] = useState("Work")
  const [colorCode, setColorCode] = useState(3)
  const [pinAsMain, setPinAsMain] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const loadCurrentWindow = async () => {
      const win = await chrome.windows.getCurrent()
      if (!win.id || win.id < 0) return

      const tabs = await chrome.tabs.query({ windowId: win.id })
      if (!cancelled) {
        setCurrentWindowId(win.id)
        setWindowTabs(tabs)
      }
    }

    loadCurrentWindow()
    return () => {
      cancelled = true
    }
  }, [])

  const existingSession = useMemo(() => {
    if (currentWindowId < 0) return undefined
    return sessions.find((s) => s.isOpen && s.windowId === currentWindowId)
  }, [currentWindowId, sessions])

  const previewTabs = useMemo(() => {
    return windowTabs.filter((tab) => {
      const url = tab.pendingUrl || tab.url || ""
      return (
        url !== "" &&
        !url.includes("/tabs/onboarding.html") &&
        !url.startsWith("about:blank") &&
        !url.startsWith("chrome://newtab") &&
        !url.startsWith("about:newtab")
      )
    })
  }, [windowTabs])

  const visibleTabs = previewTabs.slice(0, 4)
  const remainingCount = Math.max(0, previewTabs.length - visibleTabs.length)

  const handleSaveAndFinish = async () => {
    setErrorMsg(null)
    const finalTitle = sessionName.trim() || "My First Session"

    const checkLimit = await actions.session.checkNumberLimit()
    if (!checkLimit) {
      setErrorMsg("You have reached the maximum number of saved sessions.")
      return
    }

    const duplicate = sessions.some(
      (s) => s.title.toLowerCase() === finalTitle.toLowerCase()
    )
    if (duplicate) {
      setErrorMsg(
        `A session named "${finalTitle}" already exists. Try another name.`
      )
      return
    }

    setIsSaving(true)
    try {
      const createdOk = await actions.session.create({
        windowId: currentWindowId,
        title: finalTitle
      })

      if (!createdOk) {
        setErrorMsg("Could not save your session. Please try again.")
        setIsSaving(false)
        return
      }

      await actions.session.refreshOpenSessions()
      const allSessions = await store.sessions.getAll()
      const created =
        allSessions.find((s) => s.windowId === currentWindowId) ||
        allSessions.find((s) => s.title === finalTitle)

      if (created) {
        await store.sessions.basicUpdate(created.id, {
          colorCode,
          main: pinAsMain
        })
      }

      actions.background.rebuildContextMenus()
      if (currentWindowId > 0) {
        actions.window.setBadgeColors({ windowId: currentWindowId })
      }
      await store.onboarding.setCompleted(true)
      onComplete({
        createdSessionId: created?.id,
        createdSessionTitle: finalTitle
      })
    } catch {
      setErrorMsg("Something went wrong while saving. Please try again.")
      setIsSaving(false)
    }
  }

  const handleSkip = async () => {
    await store.onboarding.setCompleted(true)
    onComplete({})
  }

  const handleFinishExisting = async () => {
    await store.onboarding.setCompleted(true)
    onComplete({
      createdSessionId: existingSession?.id,
      createdSessionTitle: existingSession?.title
    })
  }

  return (
    <>
      <div className="step-heading">
        <span className="step-eyebrow">Final Step</span>
        <h1 className="step-title">Save your first session</h1>
        <p className="step-subtitle">
          Turn your current browser window into a live Flow session so
          everything is ready to go.
        </p>
      </div>

      {existingSession ? (
        <div className="already-saved-card">
          <span className="already-saved-icon" aria-hidden="true">
            <MdCheckCircle />
          </span>
          <h2 className="already-saved-title">
            This window is already saved as &quot;{existingSession.title}&quot;
          </h2>
          <p className="already-saved-desc">
            Your tabs are already live-synced with Flow. You&apos;re ready to
            jump back in anytime.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={handleFinishExisting}
          >
            Finish Tour
          </button>
        </div>
      ) : (
        <div className="first-session-layout">
          <div className="window-summary-card">
            <div className="summary-header">
              <span className="summary-title">Your current window</span>
              <span className="summary-count">
                {previewTabs.length} {previewTabs.length === 1 ? "tab" : "tabs"}
              </span>
            </div>

            {previewTabs.length === 0 ? (
              <div className="summary-empty">
                <MdTab aria-hidden="true" />
                <strong>Ready to start fresh</strong>
                <span>
                  Open tabs in this window anytime and Flow will save them
                  automatically.
                </span>
              </div>
            ) : (
              <>
                <ul className="summary-tabs-list">
                  {visibleTabs.map((tab, idx) => (
                    <li key={tab.id ?? idx}>
                      <MdPublic aria-hidden="true" />
                      <span>{tab.title || tab.url || "New Tab"}</span>
                    </li>
                  ))}
                </ul>
                {remainingCount > 0 && (
                  <span className="summary-more-pill">
                    +{remainingCount} more{" "}
                    {remainingCount === 1 ? "tab" : "tabs"}
                  </span>
                )}
              </>
            )}
          </div>

          <div className="session-form-card">
            <div className="field-group">
              <label htmlFor="onboarding-session-name" className="field-label">
                Session name
              </label>
              <input
                id="onboarding-session-name"
                type="text"
                className="text-input"
                maxLength={INPUT_MAX_LENGTH}
                value={sessionName}
                placeholder="e.g. Work, Research, Daily..."
                onChange={(e) => {
                  setSessionName(e.target.value)
                  if (errorMsg) setErrorMsg(null)
                }}
              />
              <div className="quick-chips">
                {QUICK_NAMES.map((name) => (
                  <button
                    key={name}
                    type="button"
                    className={`chip-btn ${sessionName === name ? "active" : ""}`}
                    onClick={() => {
                      setSessionName(name)
                      if (errorMsg) setErrorMsg(null)
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <span id="onboarding-color-label" className="field-label">
                Color
              </span>
              <div
                className="color-swatches-row"
                role="radiogroup"
                aria-labelledby="onboarding-color-label"
              >
                {Array.from(
                  { length: NUMBER_OF_COLOR_CODES },
                  (_, i) => i + 1
                ).map((code) => (
                  <button
                    key={code}
                    type="button"
                    role="radio"
                    aria-checked={colorCode === code}
                    aria-label={COLOR_LABELS[code] || `Color ${code}`}
                    title={COLOR_LABELS[code] || `Color ${code}`}
                    className={`onboarding-color-swatch color-${code} ${
                      colorCode === code ? "selected" : ""
                    }`}
                    onClick={() => setColorCode(code)}
                  >
                    {colorCode === code && <MdCheck aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="toggle-row">
              <div className="toggle-copy">
                <span className="toggle-title">Pin as Main Session</span>
                <span className="toggle-desc">
                  Auto-opens when your browser starts
                </span>
              </div>
              <ToggleSwitch
                ariaLabel="Pin as Main Session"
                checked={pinAsMain}
                onChange={setPinAsMain}
              />
            </div>

            {errorMsg && (
              <p className="inline-error" role="alert">
                {errorMsg}
              </p>
            )}

            <div className="step5-actions">
              <button
                type="button"
                className="btn-primary"
                disabled={isSaving}
                onClick={handleSaveAndFinish}
              >
                {isSaving ? "Saving..." : "Save Window & Finish"}
              </button>
              <button
                type="button"
                className="btn-secondary"
                disabled={isSaving}
                onClick={handleSkip}
              >
                Skip for now
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default FirstSessionStep
