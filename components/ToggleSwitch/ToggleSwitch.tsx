import { useEffect, useState } from "react"
import "./ToggleSwitch.scss"

interface ToggleSwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  ariaLabel?: string
}

const ToggleSwitch = ({
  checked,
  onChange,
  disabled = false,
  ariaLabel
}: ToggleSwitchProps) => {
  const [transition, setTransition] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setTransition(true)
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      className="toggle-switch-container"
      data-transition={transition}
      data-disabled={disabled}
      data-checked={checked}
      onClick={() => {
        if (!disabled) onChange(!checked)
      }}
    >
      <span className="switch" />
    </button>
  )
}

export default ToggleSwitch
