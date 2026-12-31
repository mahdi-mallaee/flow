import { useEffect, useState } from "react"
import { MdCheckCircleOutline, MdErrorOutline } from "react-icons/md"
import actions from "~actions"
import Logo from "~components/Logo"
import ThemeProvider from "~components/ThemeProvider"
import { logger } from "~utils/logger"
import "./unsavedAlert.scss"

type AlertUIState = "default" | "saved-session" | "error"

const UnsavedAlert = () => {
  const [uiState, setUiState] = useState<AlertUIState>("default")

  const openMainPopup = async () => {
    await actions.background.syncActionBehavior()
    await chrome.action.openPopup()
  }

  const saveSessionHandler = async () => {
    const windowId = (await chrome.windows.getCurrent()).id
    const checkLimit = await actions.session.checkNumberLimit()
    if (!checkLimit) {
      setUiState("error")
      setTimeout(() => {
        openMainPopup()
      }, 6000)
      return
    }
    const result = await actions.session.create({ windowId })
    if (!result) {
      logger.error("Session creation failed")
      setTimeout(() => {
        openMainPopup()
      }, 6000)
      setUiState("error")
      return
    }

    setUiState("saved-session")
    setTimeout(() => {
      window.close()
    }, 3000)

    await actions.session.refreshOpenSessions()
    await actions.window.refreshUnsavedWindows()
  }

  const dismissHandler = async () => {
    await actions.background.syncActionBehavior()
    window.close()
  }

  useEffect(() => {
    const timer = setTimeout(async () => {
      await actions.background.syncActionBehavior()
      window.close()
    }, 10000)
    return () => clearTimeout(timer)
  }, [])

  const renderContent = () => {
    switch (uiState) {
      case "saved-session":
        return (
          <div className="state-card success">
            <MdCheckCircleOutline className="state-icon" aria-hidden="true" />
            <div className="state-title">Session saved</div>
            <div className="state-desc">
              You can now find this window in your sessions list.
            </div>
          </div>
        )
      case "error":
        return (
          <div className="state-card error">
            <MdErrorOutline className="state-icon" aria-hidden="true" />
            <div className="state-title">Could not save session</div>
            <div className="state-desc">
              Try saving it manually from the Flow popup.
            </div>
          </div>
        )
      default:
        return (
          <div className="default-state">
            <div className="prompt-text">
              This window isn&apos;t saved yet. Save it as a session to keep
              your tabs organized?
            </div>
            <div className="buttons">
              <button
                type="button"
                className="alert-btn secondary"
                onClick={dismissHandler}
              >
                Dismiss
              </button>
              <button
                type="button"
                className="alert-btn primary"
                onClick={saveSessionHandler}
              >
                Save Session
              </button>
            </div>
          </div>
        )
    }
  }

  return (
    <ThemeProvider>
      <div className="unsaved-alert">
        <div className="logo-container">
          <Logo />
          <span className="brand-name">Flow</span>
          <span className="brand-sub">Tab Manager</span>
        </div>
        {renderContent()}
      </div>
    </ThemeProvider>
  )
}

export default UnsavedAlert
