import { type ReactNode, useEffect, useId, useRef } from "react"
import { MdClose } from "react-icons/md"

import "./ConfirmDialog.scss"

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  variant?: "danger" | "primary"
  onConfirm: () => void
  onCancel: () => void
}

const ConfirmDialog = ({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  onConfirm,
  onCancel
}: ConfirmDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const titleId = useId()
  const descId = useId()

  // Sync controlled `open` prop with native modal lifecycle
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  // Light-dismiss fallback for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return

    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect()
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
    }

    let pressedOutside = false
    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event)
    }
    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event) && dialog.open) {
        dialog.close()
      }
      pressedOutside = false
    }

    dialog.addEventListener("pointerdown", handlePointerDown)
    dialog.addEventListener("pointerup", handlePointerUp)
    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown)
      dialog.removeEventListener("pointerup", handlePointerUp)
    }
  }, [])

  const handleClose = () => {
    const dialog = dialogRef.current
    if (!dialog) return

    const returnValue = dialog.returnValue
    dialog.returnValue = ""

    if (returnValue === "confirm") {
      onConfirm()
    } else {
      onCancel()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={handleClose}
      onClick={(e) => e.stopPropagation()}
      {...({ closedby: "any" } as Record<string, string>)}>
      <form method="dialog" className="confirm-dialog-form">
        <div className="confirm-dialog-header">
          <h1 id={titleId} className="confirm-dialog-title">
            {title}
          </h1>
          <button
            type="submit"
            value="cancel"
            className="confirm-dialog-close"
            aria-label="Close dialog">
            <MdClose />
          </button>
        </div>

        <div id={descId} className="confirm-dialog-body">
          {message}
        </div>

        <div className="confirm-dialog-actions">
          <button
            type="submit"
            value="cancel"
            className="confirm-dialog-btn cancel"
            autoFocus>
            {cancelLabel}
          </button>
          <button
            type="submit"
            value="confirm"
            className={`confirm-dialog-btn ${variant}`}>
            {confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  )
}

export default ConfirmDialog
