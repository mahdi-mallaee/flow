import * as backupStore from "./backups/store"
import * as onboardingStore from "./onboarding/store"
import * as sessionsStore from "./sessions/store"
import * as settingsStore from "./settings/store"
import * as windowsStore from "./window/store"

const store = {
  sessions: sessionsStore,
  settings: settingsStore,
  backups: backupStore,
  windows: windowsStore,
  onboarding: onboardingStore
}

export default store
