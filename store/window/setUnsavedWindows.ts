import { localStore } from "~utils/storageManager"
import { StoreKeys, type UnsavedWindow } from "~utils/types"

const setUnsavedWindows = async (windows: UnsavedWindow[]) => {
  if (!windows) return
  const existing = await localStore.get<UnsavedWindow[]>(
    StoreKeys.unsavedWindows
  )
  if (
    Array.isArray(existing) &&
    existing.length === windows.length &&
    existing.every(
      (w, i) => w.id === windows[i].id && w.tabsCount === windows[i].tabsCount
    )
  ) {
    return
  }

  await localStore.set(StoreKeys.unsavedWindows, windows)
}

export default setUnsavedWindows
