import { localStore } from "~utils/storageManager"
import { SessionsKeys, type SessionTabsStore, type Tab } from "~utils/types"
import refreshSessionStatus from "./refreshSessionStatus"

const setTabs = async (sessionId: string, tabs: Tab[]) => {
  if (!Array.isArray(tabs)) return
  const storedTabs: SessionTabsStore[] =
    (await localStore.get(SessionsKeys.tab)) || []
  const storedTab = storedTabs.find((st) => st.sessionId === sessionId)
  if (storedTab) {
    storedTab.tabs = tabs
  } else {
    storedTabs.push({ sessionId, tabs })
  }
  await localStore.set(SessionsKeys.tab, storedTabs)
  await refreshSessionStatus()
}

export default setTabs
