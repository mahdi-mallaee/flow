import { useStorage } from "@plasmohq/storage/hook"
import { createContext, useContext } from "react"
import { DEFAULT_SETTINGS } from "~utils/constants"
import { localStore } from "~utils/storageManager"
import { StoreKeys, type Settings } from "~utils/types"

export const SettingsContext = createContext<Settings | null>(null)

export const useSettingsStorage = (): Settings => {
  const [settings] = useStorage<Settings>(
    {
      instance: localStore,
      key: StoreKeys.settings
    },
    DEFAULT_SETTINGS
  )

  return settings
}

const useSettings = (): Settings => {
  return useContext(SettingsContext) ?? DEFAULT_SETTINGS
}

export default useSettings
