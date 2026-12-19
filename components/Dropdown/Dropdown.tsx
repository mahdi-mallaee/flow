import { AnimatePresence, motion } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { MdCheck, MdExpandMore } from "react-icons/md"
import "./Dropdown.scss"

type Option = {
  value: string
  label: string
}

const Dropdown = ({
  options,
  value,
  onChange
}: {
  options: Option[]
  value: string
  onChange: (value: any) => void
}) => {
  const [isActive, setIsActive] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const maxWidth = Math.max(...options.map((option) => option.label.length)) + 6
  const dropdownWidth = { minWidth: `${Math.min(maxWidth, 20)}ch` }
  const selectedOption =
    options.find((option) => option.value === value) || options[0]

  useEffect(() => {
    if (!isActive) return
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsActive(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsActive(false)
      }
    }
    document.addEventListener("mousedown", handleOutsideClick)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isActive])

  return (
    <div className="dropdown" ref={containerRef} style={dropdownWidth}>
      <button
        type="button"
        className={`value-container ${isActive ? "open" : ""}`}
        aria-expanded={isActive}
        onClick={() => setIsActive((prev) => !prev)}
      >
        <span className="value">{selectedOption.label}</span>
        <MdExpandMore className="chevron" aria-hidden="true" />
      </button>

      <AnimatePresence>
        {isActive && (
          <motion.div
            className="options"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14 }}
          >
            {options.map((option) => {
              const isSelected = option.value === selectedOption.value
              return (
                <button
                  key={option.value}
                  type="button"
                  className={`option ${isSelected ? "selected" : ""}`}
                  onClick={() => {
                    setIsActive(false)
                    if (!isSelected) onChange(option.value)
                  }}
                >
                  <span>{option.label}</span>
                  {isSelected && <MdCheck aria-hidden="true" />}
                </button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Dropdown
