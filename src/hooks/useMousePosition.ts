import { useEffect, useRef } from 'react'

/** Normalised (-1..1) pointer ref, updated without re-rendering. */
export function useMousePosition() {
  const pos = useRef({ x: 0, y: 0, px: 0, py: 0 })
  useEffect(() => {
    const move = (e: PointerEvent) => {
      pos.current.px = e.clientX
      pos.current.py = e.clientY
      pos.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pos.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])
  return pos
}
