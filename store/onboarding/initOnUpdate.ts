import logger from "~utils/logger"
import { localStore } from "~utils/storageManager"
import { StoreKeys } from "~utils/types"

const initOnUpdate = async (): Promise<boolean> => {
  try {
    const existing = await localStore.get<boolean>(
      StoreKeys.onboardingCompleted
    )
    if (existing === undefined) {
      await localStore.set(StoreKeys.onboardingCompleted, true)
    }
    return true
  } catch (error) {
    logger.error(
      "ERROR: could not initialize onboarding status -> store/onboarding/initOnUpdate",
      error
    )
    return false
  }
}

export default initOnUpdate
