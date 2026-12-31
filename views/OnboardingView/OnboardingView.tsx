import { AnimatePresence, motion } from "motion/react"
import { useCallback, useEffect, useState } from "react"
import {
  MdArrowBack,
  MdArrowForward,
  MdCheck,
  MdCheckCircle,
  MdOpenInNew
} from "react-icons/md"
import actions from "~actions"
import Logo from "~components/Logo"
import store from "~store"
import { LANDING_PAGE_URL } from "~utils/constants"
import FirstSessionStep from "./steps/FirstSessionStep"
import PowerControlsStep from "./steps/PowerControlsStep"
import SetupStep from "./steps/SetupStep"
import SwitchingStep from "./steps/SwitchingStep"
import WelcomeStep from "./steps/WelcomeStep"
import "./OnboardingView.scss"

const GITHUB_URL = "https://github.com/mahdi-mallaee/flow"

const STEPS = [
  { id: 0, label: "Live Windows" },
  { id: 1, label: "Setup" },
  { id: 2, label: "Switching" },
  { id: 3, label: "Controls" },
  { id: 4, label: "First Session" }
]

interface CompletionResult {
  createdSessionId?: string
  createdSessionTitle?: string
  skipped?: boolean
}

const OnboardingView = () => {
  const [stepIndex, setStepIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [completion, setCompletion] = useState<CompletionResult | null>(null)

  const goToStep = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= STEPS.length || nextIndex === stepIndex) {
        return
      }
      setDirection(nextIndex > stepIndex ? 1 : -1)
      setStepIndex(nextIndex)
    },
    [stepIndex]
  )

  const handleNext = useCallback(() => {
    if (stepIndex < STEPS.length - 1) {
      setDirection(1)
      setStepIndex((prev) => prev + 1)
    }
  }, [stepIndex])

  const handleBack = useCallback(() => {
    if (stepIndex > 0) {
      setDirection(-1)
      setStepIndex((prev) => prev - 1)
    }
  }, [stepIndex])

  const handleSkipTour = async () => {
    await store.onboarding.setCompleted(true)
    setDirection(1)
    setCompletion({ skipped: true })
  }

  const handleComplete = (result: {
    createdSessionId?: string
    createdSessionTitle?: string
  }) => {
    setDirection(1)
    setCompletion(result)
  }

  const handleOpenWorkspace = async () => {
    await actions.session.openSessionsPage(
      completion?.createdSessionId
        ? { sessionId: completion.createdSessionId }
        : undefined
    )
    window.close()
  }

  const handleCloseTab = async () => {
    try {
      const tabs = await chrome.tabs.query({ currentWindow: true })
      if (tabs.length <= 1) {
        await chrome.tabs.create({ active: true })
      }
    } catch {
      // Defensive fallback
    }
    window.close()
  }

  useEffect(() => {
    if (completion) return

    const handleKeyDown = (e: KeyboardEvent) => {
      const active = document.activeElement
      if (
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement ||
        active instanceof HTMLSelectElement ||
        active?.closest('[role="radiogroup"]')
      ) {
        return
      }

      if (e.key === "ArrowRight") {
        e.preventDefault()
        handleNext()
      } else if (e.key === "ArrowLeft") {
        e.preventDefault()
        handleBack()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [completion, handleBack, handleNext])

  const renderStep = () => {
    switch (stepIndex) {
      case 0:
        return <WelcomeStep />
      case 1:
        return <SetupStep />
      case 2:
        return <SwitchingStep />
      case 3:
        return <PowerControlsStep />
      case 4:
        return <FirstSessionStep onComplete={handleComplete} />
      default:
        return <WelcomeStep />
    }
  }

  return (
    <div className="onboarding-shell">
      <header className="onboarding-header">
        <div className="brand">
          <span className="logo" aria-hidden="true">
            <Logo />
          </span>
          <span className="brand-name">Flow</span>
        </div>

        {!completion && (
          <nav className="stepper" aria-label="Onboarding progress">
            <ol className="stepper-list">
              {STEPS.map((step, idx) => {
                const isActive = idx === stepIndex
                const isDone = idx < stepIndex
                return (
                  <li key={step.id} className="stepper-item">
                    <button
                      type="button"
                      className={`stepper-btn ${isActive ? "active" : ""} ${
                        isDone ? "done" : ""
                      }`}
                      aria-current={isActive ? "step" : undefined}
                      aria-label={`Step ${idx + 1}: ${step.label}`}
                      title={`${idx + 1}. ${step.label}`}
                      onClick={() => goToStep(idx)}
                    >
                      <span className="stepper-dot">
                        {isDone ? <MdCheck aria-hidden="true" /> : idx + 1}
                      </span>
                      <span className="stepper-label">{step.label}</span>
                    </button>
                    {idx < STEPS.length - 1 && (
                      <span
                        className={`stepper-line ${isDone ? "done" : ""}`}
                        aria-hidden="true"
                      />
                    )}
                  </li>
                )
              })}
            </ol>
          </nav>
        )}

        <div className="header-right">
          {!completion && (
            <button
              type="button"
              className="skip-tour-btn"
              onClick={handleSkipTour}
            >
              Skip tour
            </button>
          )}
        </div>
      </header>

      <main className="onboarding-main">
        <AnimatePresence mode="wait" initial={false}>
          {completion ? (
            <motion.div
              key="complete"
              className="onboarding-step complete-step"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            >
              <div className="complete-icon" aria-hidden="true">
                <MdCheckCircle />
              </div>
              <h1 className="step-title">You&apos;re all set!</h1>
              <p className="step-subtitle">
                {completion.createdSessionTitle ? (
                  <>
                    Your session{" "}
                    <strong>&quot;{completion.createdSessionTitle}&quot;</strong>{" "}
                    is saved and live-synced. Close windows anytime without
                    losing your tabs.
                  </>
                ) : (
                  <>
                    Whenever you&apos;re ready, open the Flow icon in your
                    toolbar to save your current window as a session in one
                    click.
                  </>
                )}
              </p>

              <p className="complete-hint">
                You can replay this guide anytime from{" "}
                <strong>Settings &rarr; Getting Started Guide</strong>.
              </p>

              <div className="complete-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleOpenWorkspace}
                >
                  <MdOpenInNew aria-hidden="true" />
                  <span>Open Workspace</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleCloseTab}
                >
                  Start Browsing
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={stepIndex}
              className="onboarding-step"
              initial={{ opacity: 0, x: direction * 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -20 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            >
              {renderStep()}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="onboarding-footer">
        <div className="footer-left">
          {!completion && (
            <span className="step-counter">
              Step {stepIndex + 1} of {STEPS.length}
            </span>
          )}
          <div className="footer-links">
            <a
              href={LANDING_PAGE_URL}
              target="_blank"
              rel="noreferrer"
              className="footer-link"
            >
              Website
            </a>
            <span className="footer-sep" aria-hidden="true">
              &middot;
            </span>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="footer-link"
            >
              GitHub
            </a>
          </div>
        </div>

        {!completion && (
          <div className="footer-nav">
            {stepIndex > 0 && (
              <button
                type="button"
                className="btn-secondary"
                onClick={handleBack}
              >
                <MdArrowBack aria-hidden="true" />
                <span>Back</span>
              </button>
            )}
            {stepIndex < STEPS.length - 1 && (
              <button
                type="button"
                className="btn-primary"
                onClick={handleNext}
              >
                <span>Next</span>
                <MdArrowForward aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </footer>
    </div>
  )
}

export default OnboardingView
