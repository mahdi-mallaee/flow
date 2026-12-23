import { WINDOWID_NONE } from "~utils/constants"
import { localStore } from "~utils/storageManager"
import {
  SessionsKeys,
  type BasicSession,
  type SessionOpenStatus
} from "~utils/types"
import refreshSessionStatus from "./refreshSessionStatus"

const syncOpenStatus = async (openWindowIds: Set<number>): Promise<void> => {
  const [basics, opens] = await Promise.all([
    localStore
      .get<BasicSession[]>(SessionsKeys.basic)
      .then((res) => res || []),
    localStore
      .get<SessionOpenStatus[]>(SessionsKeys.open)
      .then((res) => res || [])
  ])

  let changed = false
  const nextOpens = [...opens]
  const indexMap = new Map<string, number>()
  nextOpens.forEach((os, idx) => {
    indexMap.set(os.sessionId, idx)
  })

  for (const basic of basics) {
    const existingIndex = indexMap.get(basic.id)
    if (existingIndex === undefined) {
      indexMap.set(basic.id, nextOpens.length)
      nextOpens.push({
        sessionId: basic.id,
        isOpen: false,
        windowId: WINDOWID_NONE,
        freeze: false
      })
      changed = true
      continue
    }

    const current = nextOpens[existingIndex]
    const shouldBeOpen =
      current.windowId > 0 && openWindowIds.has(current.windowId)
    if (shouldBeOpen && !current.isOpen) {
      nextOpens[existingIndex] = { ...current, isOpen: true }
      changed = true
    } else if (
      !shouldBeOpen &&
      (current.isOpen || current.windowId !== WINDOWID_NONE)
    ) {
      nextOpens[existingIndex] = {
        ...current,
        isOpen: false,
        windowId: WINDOWID_NONE
      }
      changed = true
    }
  }

  if (!changed) return

  await localStore.set(SessionsKeys.open, nextOpens)
  await refreshSessionStatus()
}

export default syncOpenStatus
