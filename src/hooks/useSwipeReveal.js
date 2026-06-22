import { useRef, useState } from 'react'

// Horizontal swipe-to-reveal gesture (e.g. swipe-left-to-delete rows).
// Reads the live drag offset from a ref inside onPointerUp instead of state,
// since a fast flick can fire pointerup before React flushes the last setDragX.
export function useSwipeReveal({ revealDistance = 72, closeThreshold = 40, clamp = 88, disabled = false } = {}) {
  const [dragX, setDragX]     = useState(0)
  const [revealed, setRevealed] = useState(false)
  const drag = useRef({ dragging: false, startX: 0, startY: 0, axis: null, lastX: 0 })

  function close() { setDragX(0); setRevealed(false) }

  function onPointerDown(e) {
    if (disabled) return
    drag.current = { dragging: true, startX: e.clientX, startY: e.clientY, axis: null, lastX: dragX }
  }
  function onPointerMove(e) {
    const d = drag.current
    if (!d.dragging) return
    const dx = e.clientX - d.startX
    const dy = e.clientY - d.startY
    if (!d.axis) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return
      d.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
    }
    if (d.axis === 'y') return
    const base = revealed ? -revealDistance : 0
    const clamped = Math.max(-clamp, Math.min(0, base + dx))
    d.lastX = clamped
    setDragX(clamped)
  }
  function onPointerUp() {
    const d = drag.current
    if (!d.dragging) return
    d.dragging = false
    const finalX = d.axis === 'x' ? (d.lastX ?? 0) : dragX
    if (finalX < -closeThreshold) { setDragX(-revealDistance); setRevealed(true) }
    else close()
  }

  return {
    dragX,
    revealed,
    close,
    isDragging: drag.current.dragging,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
  }
}
