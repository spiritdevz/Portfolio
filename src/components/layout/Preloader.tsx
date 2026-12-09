import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

export default function Preloader({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0)
  const [show, setShow] = useState(true)

  useEffect(() => {
    let raf = 0
    const start = performance.now()
    const dur = 1700
    const tick = (t: number) => {
      const p = Math.min((t - start) / dur, 1)
      setN(Math.round(1 - Math.pow(1 - p, 3) === 1 ? 100 : (1 - Math.pow(1 - p, 3)) * 100))
      if (p < 1) raf = requestAnimationFrame(tick)
      else setTimeout(() => setShow(false), 250)
    }
    raf = requestAnimationFrame(tick)
    document.body.style.overflow = 'hidden'
    return () => {
      cancelAnimationFrame(raf)
      document.body.style.overflow = ''
    }
  }, [])

  return (
    <AnimatePresence onExitComplete={onDone}>
      {show && (
        <motion.div
          role="status"
          aria-label={`Loading ${n}%`}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-base p-6 md:p-12"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          initial={{ clipPath: 'inset(0 0 0% 0)' }}
        >
          <span className="mono-label">Portfolio — 2026</span>
          <div className="flex items-end justify-between">
            <span className="font-display text-[26vw] font-extrabold leading-none tabular-nums md:text-[18vw]">
              {String(n).padStart(2, '0')}
            </span>
            <span className="mono-label pb-4">Loading experience</span>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-px bg-line">
            <div className="h-full origin-left bg-accent" style={{ transform: `scaleX(${n / 100})` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
