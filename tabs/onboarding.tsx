import { MotionConfig } from "motion/react"
import { useEffect } from "react"
import browser from "webextension-polyfill"
import ThemeProvider from "~components/ThemeProvider"
import OnboardingView from "~views/OnboardingView"
import "./onboarding.scss"

;(globalThis as any).chrome = browser

const OnboardingPage = () => {
  useEffect(() => {
    document.title = "Welcome to Flow — Getting Started"
  }, [])

  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <div className="onboarding-page">
          <OnboardingView />
        </div>
      </MotionConfig>
    </ThemeProvider>
  )
}

export default OnboardingPage
