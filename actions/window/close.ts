import logger from "~utils/logger"
import checkId from "./checkId"

const close = async (windowId: number): Promise<boolean> => {
  if (!checkId(windowId)) {
    return false
  }

  try {
    await chrome.windows.remove(windowId)
    return true
  } catch (err) {
    logger.error("Failed to close window:", err)
    return false
  }
}

export default close
