import isFirefox from "./isFirefox"
import { DefaultAction, Theme, type Settings } from "./types"

export const DEFAULT_MAIN_CONTAINER_HEIGHT = 470
export const ALERT_MESSAGE_DURATION_MS = 4000
export const INPUT_MAX_LENGTH = 25
export const WINDOWID_NONE = -1
export const NEW_TAB_URL = ((): string => {
  if (isFirefox()) {
    return "about:newtab"
  }
  return "chrome://newtab/"
})()
export const EMAIL = "flow.extension@gmail.com"
export const BACKUP_NUMBER_LIMIT = 50
export const SESSION_NUMBER_LIMIT = 25
export const LANDING_PAGE_URL = "https://flow-extension.pages.dev/"
export const UNINSTALL_URL = "https://forms.gle/XAJq2kmTpschA8Jn8"

export const NUMBER_OF_COLOR_CODES = 5
export const COLOR_CODES = {
  1: "#ff9c9c",
  2: "#98FF96",
  3: "#8699FF",
  4: "#e884ff",
  5: "#f3f376"
}

export const TAB_GROUP_COLORS: {
  name: chrome.tabGroups.Color | `${chrome.tabGroups.Color}`
  hex: string
  label: string
}[] = [
  { name: "grey", hex: "#5f6368", label: "Grey" },
  { name: "blue", hex: "#1a73e8", label: "Blue" },
  { name: "red", hex: "#d93025", label: "Red" },
  { name: "yellow", hex: "#e37400", label: "Yellow" },
  { name: "green", hex: "#188038", label: "Green" },
  { name: "pink", hex: "#d01884", label: "Pink" },
  { name: "purple", hex: "#a142f4", label: "Purple" },
  { name: "cyan", hex: "#007b83", label: "Cyan" },
  { name: "orange", hex: "#e8710a", label: "Orange" }
]

export const DEFAULT_SETTINGS: Settings = {
  theme: Theme.osDefault,
  newSessionWindowState: "normal",
  autoBackupsInterval: "30",
  createBackupBeforeSessionDelete: true,
  deleteNewTabsWhenOpeningSession: false,
  openSessionInCurrentWindow: false,
  showLargeSessionWarning: true,
  createSessionInCurrentWindow: false,
  defaultAction: DefaultAction.popup,
  saveWindowsPosition: false,
  clearHistoryAfterSessionOpening: false,
  showSessionBadge: true
}