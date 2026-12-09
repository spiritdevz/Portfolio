import { useEffect, useRef, useState } from 'react'
import { useIsTouch, useReducedMotion } from '@/hooks/useReducedMotion'

/** Desktop-only cursor. Elements opt-in with data-cursor="VIEW CASE". */
export default function CustomCursor() {
  const touch = useIsTouch()
  const reduced = useReducedMotion()
  const dot = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')

  useEffect(() => {
    if (touch || reduced) return
    document.documentElement.classList.add('cursor-none-desktop')
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0
    const move = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]')
      setLabel(t?.dataset.cursor ?? '')
    }
    const loop = () => {
      cx += (x - cx) * 0.2
      cy += (y - cy) * 0.2
      if (dot.current) dot.current.style.transform = `translate3d(${cx}px,${cy}px,0)`
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => {
      document.documentElement.classList.remove('cursor-none-desktop')
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [touch, reduced])

  if (touch || reduced) return null
  return (
    <div ref={dot} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[95] mix-blend-normal">
      <div
        className="-translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full bg-btnbg text-btnink transition-[width,height,opacity] duration-300"
        style={{ width: label ? 92 : 12, height: label ? 92 : 12, opacity: label ? 1 : 0.9 }}
      >
        {label && <span className="font-mono text-[10px] font-medium tracking-widest">{label}</span>}
      </div>
    </div>
  )
}
