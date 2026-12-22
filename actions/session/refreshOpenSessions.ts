import store from "~store"

/**
 * Refreshes the open status of all saved sessions by checking if their associated windows are still open.
 * Reads only session metadata/status and writes at most once if any session's open state changed.
 */
const refreshOpenSessions = async () => {
  const windows = await chrome.windows.getAll()
  const openWindowIds = new Set(
    windows
      .map((w) => w.id)
      .filter((id): id is number => typeof id === "number" && id > 0)
  )

  await store.sessions.syncOpenStatus(openWindowIds)
}

export default refreshOpenSessions
