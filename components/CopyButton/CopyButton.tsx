import { useEffect, useRef, useState } from "react"
import { MdCheck, MdContentCopy } from "react-icons/md"
import "./CopyButton.scss"

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  const clickHandler = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      setCopied(false)
    }, 1600)
  }

  return (
    <button
      type="button"
      className={`copy-button ${copied ? "copied" : ""}`}
      onClick={clickHandler}
    >
      {copied ? <MdCheck aria-hidden="true" /> : <MdContentCopy aria-hidden="true" />}
      <span>{copied ? "Copied" : "Copy"}</span>
    </button>
  )
}

export default CopyButton
