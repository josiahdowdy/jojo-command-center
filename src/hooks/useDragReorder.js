import { useRef, useState } from 'react'

// Pointer-events based reorder — works with both touch and mouse, unlike
// HTML5 drag-and-drop. Grab a row's handle to start; whichever row you're
// over gets a visual insertion indicator; the actual swap only commits on
// release, so there's no live-reflow math to get wrong mid-drag.
//
// `items` needs `.id` on each entry. `onCommit(newOrderedIds)` fires once,
// on drop, with the full reordered id list.
export function useDragReorder(items, onCommit) {
  const [draggedId, setDraggedId] = useState(null)
  const [overId, setOverId] = useState(null)
  const containerRef = useRef(null)
  const active = useRef(false)

  function onHandlePointerDown(id, e) {
    e.preventDefault()
    e.stopPropagation()
    // Capture so move/up keep firing (and bubbling to the container below)
    // even if a fast drag briefly carries the pointer outside the list.
    e.currentTarget.setPointerCapture?.(e.pointerId)
    active.current = true
    setDraggedId(id)
  }

  function onContainerPointerMove(e) {
    if (!active.current) return
    const container = containerRef.current
    if (!container) return
    const rows = container.querySelectorAll('[data-reorder-id]')
    for (const row of rows) {
      const rect = row.getBoundingClientRect()
      if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
        setOverId(row.getAttribute('data-reorder-id'))
        return
      }
    }
  }

  function onContainerPointerUp() {
    if (active.current && draggedId && overId && draggedId !== overId) {
      const ids = items.map(i => i.id)
      const fromIdx = ids.indexOf(draggedId)
      if (fromIdx !== -1) {
        ids.splice(fromIdx, 1)
        const toIdx = ids.indexOf(overId)
        ids.splice(toIdx === -1 ? ids.length : toIdx, 0, draggedId)
        onCommit(ids)
      }
    }
    active.current = false
    setDraggedId(null)
    setOverId(null)
  }

  return {
    draggedId,
    overId,
    containerRef,
    onHandlePointerDown,
    containerHandlers: {
      onPointerMove: onContainerPointerMove,
      onPointerUp: onContainerPointerUp,
      onPointerCancel: onContainerPointerUp,
    },
  }
}
