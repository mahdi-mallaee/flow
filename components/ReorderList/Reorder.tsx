import { Reorder, useDragControls, type DragControls } from "motion/react"
import { createContext, useContext, useState, type ReactNode } from "react"
import "./Reorder.scss"

interface ListProps<T extends { id: string }> {
  items: T[]
  onReorder: (items: T[]) => void
  children?: ReactNode
}

const ReorderItemContext = createContext<DragControls | null>(null)

export const ReorderList = <T extends { id: string }>({
  items,
  onReorder,
  children
}: ListProps<T>) => {
  return (
    <Reorder.Group
      axis="y"
      values={items}
      onReorder={onReorder}
      className="reorder-list-items"
    >
      {children}
    </Reorder.Group>
  )
}

interface ItemProps<T extends { id: string }> {
  value: T
  children: ReactNode
  onDragStart?: () => void
  onDragEnd?: () => void
}

export const ReorderItem = <T extends { id: string }>({
  value,
  children,
  onDragStart,
  onDragEnd
}: ItemProps<T>) => {
  const dragControls = useDragControls()
  const [isDragging, setIsDragging] = useState(false)

  return (
    <ReorderItemContext.Provider value={dragControls}>
      <Reorder.Item
        value={value}
        dragListener={false}
        dragControls={dragControls}
        className={`reorder-item ${isDragging ? "drag" : ""}`}
        layout="position"
        transition={{ duration: 0.16 }}
        onDragStart={() => {
          setIsDragging(true)
          onDragStart?.()
        }}
        onDragEnd={() => {
          setIsDragging(false)
          onDragEnd?.()
        }}
      >
        {children}
      </Reorder.Item>
    </ReorderItemContext.Provider>
  )
}

export const ItemDragController = ({
  children
}: {
  id?: string
  children: ReactNode
}) => {
  const dragControls = useContext(ReorderItemContext)
  return (
    <div
      className="drag-controller"
      style={{ touchAction: "none" }}
      onPointerDown={(e) => {
        e.preventDefault()
        e.stopPropagation()
        dragControls?.start(e)
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  )
}
