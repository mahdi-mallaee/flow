import { AnimatePresence, motion } from "motion/react"
import {
  MdErrorOutline,
  MdInfoOutline,
  MdWarningAmber
} from "react-icons/md"
import type { AlertMessage } from "~utils/types"
import "./AlertMessage.scss"

const getAlertIcon = (type: AlertMessage["type"]) => {
  switch (type) {
    case "warning":
      return <MdWarningAmber className="alert-icon" aria-hidden="true" />
    case "error":
      return <MdErrorOutline className="alert-icon" aria-hidden="true" />
    default:
      return <MdInfoOutline className="alert-icon" aria-hidden="true" />
  }
}

const AlertMessageView = ({
  message,
  show
}: {
  message: AlertMessage
  show: boolean
}) => {
  return (
    <div className="alert-message-container" role="status" aria-live="polite">
      <AnimatePresence>
        {show && (
          <motion.div
            className={`message ${message.type}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ ease: "easeOut", duration: 0.16 }}
          >
            {getAlertIcon(message.type)}
            <span className="alert-text">{message.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default AlertMessageView
