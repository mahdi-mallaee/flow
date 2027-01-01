export interface Session extends
  Omit<BasicSession, 'sessionId'>,
  Omit<SessionOpenStatus, 'sessionId'>,
  Omit<SessionTabsStore, 'sessionId'> { }


export interface WindowPosition {
  width?: number,
  height?: number,
  top?: number,
  left?: number,
}
export interface BasicSession {
  id: string,
  title: string,
  main: boolean,
  colorCode: number,
  groups: TabGroup[],
  windowPos: WindowPosition
}

export interface SessionOpenStatus {
  isOpen: boolean,
  sessionId: string,
  windowId: number,
  freeze: boolean
}
export interface SessionTabsStore {
  tabs: Tab[],
  sessionId: string
}

export type Tab = {
  id: number,
  url: string,
  active?: boolean
  windowId: number,
  index: number,
  groupId: number,
  pinned: boolean
  title: string,
  iconUrl: string,
}

export type TabGroup = {
  id: number,
  title: string,
  color: chrome.tabGroups.Color | `${chrome.tabGroups.Color}`,
  collapsed: boolean
}

export type AlertMessage = {
  text: string,
  type: 'error' | 'warning' | 'info'
}

export type OpenSessionInput = {
  sessionId: string,
  exludedTabIndex?: number,
  currentWindowId?: number,
  alterSettingsBehavior?: boolean,
}

export type Settings = {
  theme: Theme,
  defaultAction: DefaultAction,
  newSessionWindowState: WindowState,
  autoBackupsInterval: BackupIntervalTime,
  createBackupBeforeSessionDelete: boolean,
  deleteNewTabsWhenOpeningSession: boolean,
  openSessionInCurrentWindow: boolean,
  showLargeSessionWarning: boolean,
  createSessionInCurrentWindow: boolean,
  saveWindowsPosition: boolean,
  clearHistoryAfterSessionOpening: boolean,
  showSessionBadge: boolean
}

export type BackupIntervalTime = '0' | '10' | '30' | '60' | '120'
export type WindowState = chrome.windows.WindowState | `${chrome.windows.WindowState}`

export enum Theme {
  light = 'light',
  magicalPurple = 'magical-purple',
  dark = 'dark',
  deepBlue = 'deep-blue',
  osDefault = 'os-default',
}

export enum DefaultAction {
  popup = "popup",
  sidepanel = "sidepanel",
  sessionManager = "sessionManager"
}

export type Path = "/" | '/settings' | '/backups'

export type Backup = {
  id: string,
  title: string,
  sessions: Session[],
  date: string,
  status: BackupStatus
  relatedItem?: {
    title: string,
    type: 'session' | 'backup'
  }
}

export type BackupStatus = 'manual' | 'before loading backup' | 'before deleting session' | 'interval backups' | 'upload'

export enum SessionsKeys {
  basic = 'basicSessions',
  open = 'openSessions',
  tab = 'sessionsTabs'
}

export enum StoreKeys {
  sessionsStatusId = 'sessionsStatusId',
  settings = 'settings',
  unsavedWindows = 'unsavedWindows',
  backups = 'backups',
  openedTabs = 'openedTabs',
  autoBackupIntervalId = 'autoBackupIntervalId',
  mainHeight = 'mainheight',
  onboardingCompleted = 'onboardingCompleted'
}

export type UnsavedWindow = {
  id: number,
  tabsCount: number
}

export type OpenedTab = {
  id: number,
  discarded: boolean
}

export enum Message {
  success = 'success',
  error = 'error',
  openSession = 'open-session',
  createSession = "create-session"
}

export type BgGlobalVar = {
  refreshUnsavedWindows: boolean,
  closingWindow: {
    status: boolean,
    windowId: number
  }
}