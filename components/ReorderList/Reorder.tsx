import { AnimatePresence } from "motion/react"
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode
} from "react"
import "./Reorder.scss"

interface ListProps {
  items: any[]
  onReorder: (items: any[]) => void
  children?: ReactNode
  scrollRef: MutableRefObject<HTMLDivElement | null>
}

const defaultItemHeight = 44
const scrollSpeed = 10

interface ReorderContextValue {
  dragItemId: string
  setDragItemId: (id: string) => void
  y: number
  dragConstraint: { top: number; bottom: number }
  reorder: (id: string) => void
  setItemPos: (id: string, y: number, height: number) => void
  itemHeight: number
}

const ReorderListContext = createContext<ReorderContextValue>({
  dragItemId: "",
  setDragItemId: () => {},
  y: 0,
  dragConstraint: { top: 0, bottom: 0 },
  reorder: () => {},
  setItemPos: () => {},
  itemHeight: defaultItemHeight
})

export const ReorderList = ({
  items,
  onReorder,
  children,
  scrollRef
}: ListProps) => {
  const [dragItemId, setDragItemId] = useState("")
  const yRef = useRef(0)
  const [yState, setYState] = useState(0)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const itemsPosRef = useRef<Record<string, { y: number; height: number }>>({})
  const [dropItemId, setDropItemId] = useState("")

  const handleScroll = () => {
    if (!dragItemId || !scrollRef?.current) return

    const el = scrollRef.current
    if (yRef.current > el.clientHeight + el.offsetTop - defaultItemHeight) {
      el.scroll({ top: el.scrollTop + scrollSpeed, behavior: "smooth" })
    }
    if (yRef.current - el.offsetTop < defaultItemHeight) {
      el.scroll({ top: el.scrollTop - scrollSpeed, behavior: "smooth" })
    }

    handleReorder()

    timeoutRef.current = setTimeout(() => {
      handleScroll()
    }, 100)
  }

  useEffect(() => {
    if (!dragItemId) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      return
    }
    handleScroll()
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [dragItemId])

  useEffect(() => {
    const onPointerUp = () => setDragItemId("")
    window.addEventListener("pointerup", onPointerUp)
    return () => window.removeEventListener("pointerup", onPointerUp)
  }, [])

  const reorder = (id: string) => {
    if (!dragItemId || !id) return

    const newItems = [...items]
    const dragItemIndex = items.findIndex((item) => item.id === dragItemId)
    const dropItemIndex = items.findIndex((item) => item.id === id)
    if (dragItemIndex === -1 || dropItemIndex === -1) return

    const temp = newItems[dragItemIndex]
    newItems[dragItemIndex] = newItems[dropItemIndex]
    newItems[dropItemIndex] = temp
    onReorder(newItems)
    setTimeout(() => {
      setDropItemId("")
    }, 50)
  }

  const handleReorder = () => {
    if (!dragItemId || !scrollRef?.current) return
    const el = scrollRef.current
    const top =
      el.scrollTop + Math.min(yRef.current, el.clientHeight + el.offsetTop)
    const nextDropItemId = items.find((item) => {
      if (item.id === dragItemId) return false
      const pos = itemsPosRef.current[item.id]
      if (!pos) return false
      const h = pos.height || defaultItemHeight
      return top > pos.y + 5 && top < pos.y + h - 5
    })?.id

    if (!nextDropItemId) return
    setDropItemId(nextDropItemId)
  }

  useEffect(() => {
    reorder(dropItemId)
  }, [dropItemId])

  const scrollEl = scrollRef?.current

  return (
    <ReorderListContext.Provider
      value={{
        dragItemId,
        setDragItemId,
        y: yState,
        dragConstraint: {
          top: scrollEl?.offsetTop || 0,
          bottom: scrollEl
            ? scrollEl.clientHeight + scrollEl.offsetTop - defaultItemHeight
            : 0
        },
        reorder,
        setItemPos: (id, y, height) => {
          itemsPosRef.current[id] = { y, height }
        },
        itemHeight: defaultItemHeight
      }}
    >
      <div
        className="reorder-list-items"
        onMouseMove={(e) => {
          yRef.current = e.clientY
          setYState(e.clientY)
          handleReorder()
        }}
        onPointerUp={() => setDragItemId("")}
      >
        <AnimatePresence>{children}</AnimatePresence>
      </div>
    </ReorderListContext.Provider>
  )
}

interface ItemProps {
  children: ReactNode
  id: string
}

export const ReorderItem = ({ children, id }: ItemProps) => {
  const { dragItemId, y, dragConstraint, setItemPos, itemHeight } =
    useContext(ReorderListContext)
  const dragRef = useRef<HTMLDivElement>(null)
  const [measuredHeight, setMeasuredHeight] = useState(itemHeight)

  useEffect(() => {
    const el = dragRef.current
    if (!el) return
    const h = el.offsetHeight || itemHeight
    if (h !== measuredHeight) {
      setMeasuredHeight(h)
    }
    setItemPos(id, el.offsetTop, h)
  })

  const isDragging = dragItemId === id

  return (
    <div
      className={`reorder-item ${isDragging ? "drag" : ""}`}
      style={isDragging ? { minHeight: measuredHeight } : undefined}
    >
      <div
        className="reorder-item-draggable"
        ref={dragRef}
        style={
          isDragging
            ? {
                top:
                  y > dragConstraint.top + measuredHeight / 2
                    ? Math.min(y - measuredHeight / 2, dragConstraint.bottom)
                    : dragConstraint.top
              }
            : undefined
        }
      >
        {children}
      </div>
    </div>
  )
}

export const ItemDragController = ({
  id,
  children
}: {
  id: string
  children: ReactNode
}) => {
  const { setDragItemId } = useContext(ReorderListContext)
  return <div onPointerDown={() => setDragItemId(id)}>{children}</div>
}
