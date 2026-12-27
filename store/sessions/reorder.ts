import logger from "~utils/logger"
import { localStore } from "~utils/storageManager"
import { SessionsKeys, type BasicSession } from "~utils/types"
import refreshSessionStatus from "./refreshSessionStatus"

const reorder = async (orderedIds: string[]): Promise<boolean> => {
  try {
    const basicSessions: BasicSession[] =
      (await localStore.get(SessionsKeys.basic)) || []
    const byId = new Map<string, BasicSession>(
      basicSessions.map((s) => [s.id, s])
    )
    const seen = new Set<string>()
    const reordered: BasicSession[] = []

    for (const id of orderedIds) {
      const session = byId.get(id)
      if (session && !seen.has(id)) {
        reordered.push(session)
        seen.add(id)
      }
    }

    for (const session of basicSessions) {
      if (!seen.has(session.id)) {
        reordered.push(session)
      }
    }

    await localStore.set(SessionsKeys.basic, reordered)
    await refreshSessionStatus()
    return true
  } catch (error) {
    logger.error(
      "ERROR: could not reorder sessions -> store/sessions/reorder",
      error
    )
    return false
  }
}

export default reorder
