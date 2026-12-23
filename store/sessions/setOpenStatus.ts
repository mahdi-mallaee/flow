import { WINDOWID_NONE } from "~utils/constants"
import { localStore } from "~utils/storageManager"
import { SessionsKeys, type SessionOpenStatus } from "~utils/types"
import refreshSessionStatus from "./refreshSessionStatus"

const setOpenStatus = async (
  sessionId: string,
  status: Partial<SessionOpenStatus>
) => {
  if (!sessionId) return
  const sessionsOpenStatus: SessionOpenStatus[] =
    (await localStore.get(SessionsKeys.open)) || []

  let index = sessionsOpenStatus.findIndex((os) => os.sessionId === sessionId)
  const hasValidWindowId =
    typeof status.windowId === "number" && status.windowId > 0
  const duplicateWindowIndex = hasValidWindowId
    ? sessionsOpenStatus.findIndex((os) => os.windowId === status.windowId)
    : -1

  if (index === -1) {
    const newStatus: SessionOpenStatus = {
      sessionId,
      isOpen: status.isOpen || false,
      windowId: status.windowId ?? WINDOWID_NONE,
      freeze: status.freeze || false
    }
    index = sessionsOpenStatus.push(newStatus) - 1
  }

  if (
    duplicateWindowIndex !== -1 &&
    sessionsOpenStatus[duplicateWindowIndex].sessionId !== sessionId
  ) {
    sessionsOpenStatus[duplicateWindowIndex].isOpen = false
    sessionsOpenStatus[duplicateWindowIndex].windowId = WINDOWID_NONE
  }

  if (index >= 0 && sessionsOpenStatus[index]) {
    if (typeof status.isOpen === "boolean") {
      sessionsOpenStatus[index].isOpen = status.isOpen
      if (status.isOpen === false && typeof status.windowId !== "number") {
        sessionsOpenStatus[index].windowId = WINDOWID_NONE
      }
    }

    if (typeof status.windowId === "number") {
      sessionsOpenStatus[index].windowId = status.windowId
    }

    if (typeof status.freeze === "boolean") {
      sessionsOpenStatus[index].freeze = status.freeze
    }
  }

  await localStore.set(SessionsKeys.open, sessionsOpenStatus)
  await refreshSessionStatus()
}

export default setOpenStatus
