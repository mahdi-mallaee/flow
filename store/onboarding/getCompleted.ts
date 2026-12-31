import { localStore } from "~utils/storageManager"
import { StoreKeys } from "~utils/types"

const getCompleted = async (): Promise<boolean> => {
  const value = await localStore.get<boolean>(StoreKeys.onboardingCompleted)
  return Boolean(value)
}

export default getCompleted
