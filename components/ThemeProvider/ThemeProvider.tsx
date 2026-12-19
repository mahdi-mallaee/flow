import { useEffect, useState, type ReactNode } from "react"
import useSettings from "~hooks/useSettings"
import { Theme } from "~utils/types"
import "../../utils/colors.css"

const getOSTheme = (): Theme => {
  if (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches
  ) {
    return Theme.dark
  }
  return Theme.light
}

const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const settings = useSettings()
  const [theme, setTheme] = useState<Theme>(() =>
    settings.theme === Theme.osDefault ? getOSTheme() : settings.theme
  )

  useEffect(() => {
    if (settings.theme !== Theme.osDefault) {
      setTheme(settings.theme)
      return
    }

    const media = window.matchMedia?.("(prefers-color-scheme: dark)")
    const syncOSTheme = () => setTheme(media?.matches ? Theme.dark : Theme.light)
    syncOSTheme()

    if (media?.addEventListener) {
      media.addEventListener("change", syncOSTheme)
      return () => media.removeEventListener("change", syncOSTheme)
    }
    return undefined
  }, [settings.theme])

  useEffect(() => {
    const isDark = theme === Theme.dark || theme === Theme.deepBlue
    document.documentElement.style.colorScheme = isDark ? "dark" : "light"
  }, [theme])

  return (
    <div id="theme-provider" data-theme={theme}>
      {children}
    </div>
  )
}

export default ThemeProvider
