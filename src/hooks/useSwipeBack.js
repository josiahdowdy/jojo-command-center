import { useRef } from 'react'

// Edge swipe-right-to-go-back gesture, like iOS's interactive pop.
// Only arms when the gesture starts within `edgeWidth` px of the left edge.
export function useSwipeBack(onBack, { edgeWidth = 40, threshold = 70 } = {}) {
  const drag = useRef({ dragging: false, startX: 0, startY: 0, axis: null })

  function onPointerDown(e) {
    if (e.clientX > edgeWidth) return
    drag.current = { dragging: true, startX: e.clientX, startY: e.clientY, axis: null }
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
  }
  function onPointerUp(e) {
    const d = drag.current
    if (!d.dragging) return
    d.dragging = false
    if (d.axis !== 'x') return
    const dx = e.clientX - d.startX
    if (dx > threshold) onBack()
  }

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp }
}
