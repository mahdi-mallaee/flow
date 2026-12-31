import logger from "~utils/logger"
import { localStore } from "~utils/storageManager"
import { StoreKeys } from "~utils/types"

const setCompleted = async (completed: boolean): Promise<boolean> => {
  try {
    await localStore.set(StoreKeys.onboardingCompleted, completed)
    return true
  } catch (error) {
    logger.error(
      "ERROR: could not set onboarding status -> store/onboarding/setCompleted",
      error
    )
    return false
  }
}

export default setCompleted
