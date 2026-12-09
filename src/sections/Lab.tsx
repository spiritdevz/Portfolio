import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import SectionHeader from '@/components/ui/SectionHeader'
import SpotlightCard from '@/components/motion/SpotlightCard'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/** Experiment 1: dot field that repels from the pointer/touch. */
function DotField() {
  const cv = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const c = cv.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio, 2)
    let w = 0, h = 0, raf = 0, visible = true
    const m = { x: -999, y: -999 }
    type Dot = { ox: number; oy: number; x: number; y: number; vx: number; vy: number }
    let dots: Dot[] = []
    const build = () => {
      const r = c.getBoundingClientRect()
      w = r.width; h = r.height
      c.width = w * dpr; c.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const gap = 22
      dots = []
      for (let x = gap / 2; x < w; x += gap) for (let y = gap / 2; y < h; y += gap) dots.push({ ox: x, oy: y, x, y, vx: 0, vy: 0 })
    }
    build()
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(c)
    const ro = new ResizeObserver(build)
    ro.observe(c)
    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect()
      m.x = e.clientX - r.left; m.y = e.clientY - r.top
    }
    const leave = () => { m.x = m.y = -999 }
    c.addEventListener('pointermove', move)
    c.addEventListener('pointerleave', leave)
    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (!visible) return
      ctx.clearRect(0, 0, w, h)
      for (const d of dots) {
        if (!reduced) {
          const dx = d.x - m.x, dy = d.y - m.y
          const dist = Math.hypot(dx, dy)
          if (dist < 90) { const f = (90 - dist) / 90; d.vx += (dx / dist) * f * 3; d.vy += (dy / dist) * f * 3 }
          d.vx += (d.ox - d.x) * 0.08; d.vy += (d.oy - d.y) * 0.08
          d.vx *= 0.82; d.vy *= 0.82
          d.x += d.vx; d.y += d.vy
        }
        const s = Math.min(Math.hypot(d.x - d.ox, d.y - d.oy) / 30, 1)
        ctx.fillStyle = `rgba(${139 - s * 105},${140 + s * 71},${255 - s * 17},${0.35 + s * 0.65})`
        ctx.beginPath(); ctx.arc(d.x, d.y, 1.6 + s * 1.5, 0, 6.283); ctx.fill()
      }
    }
    loop()
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); c.removeEventListener('pointermove', move); c.removeEventListener('pointerleave', leave) }
  }, [reduced])
  return <canvas ref={cv} aria-label="Interactive dot field: move your pointer or finger across it" role="img" className="h-full min-h-64 w-full touch-none rounded-2xl" />
}

/** Experiment 2: spring physics playground. */
function SpringPlay() {
  const [stiff, setStiff] = useState(180)
  const [damp, setDamp] = useState(12)
  const area = useRef<HTMLDivElement>(null)
  return (
    <div className="flex h-full min-h-64 flex-col gap-4">
      <div ref={area} className="relative grid flex-1 place-items-center overflow-hidden rounded-2xl bg-raised">
        <motion.div
          drag dragConstraints={area} dragElastic={0.4} dragSnapToOrigin
          dragTransition={{ bounceStiffness: stiff, bounceDamping: damp }}
          whileTap={{ scale: 1.1 }}
          transition={{ type: 'spring', stiffness: stiff, damping: damp }}
          data-cursor="DRAG"
          className="h-20 w-20 cursor-grab touch-none rounded-3xl bg-gradient-to-br from-indigo-400 to-cyan-300 active:cursor-grabbing"
          role="img" aria-label="Draggable spring object"
        />
        <span className="mono-label absolute bottom-3">Drag & release</span>
      </div>
      {[
        { l: 'Stiffness', v: stiff, s: setStiff, min: 20, max: 600 },
        { l: 'Damping', v: damp, s: setDamp, min: 2, max: 40 },
      ].map((c) => (
        <label key={c.l} className="flex items-center gap-3 text-sm text-muted">
          <span className="w-20">{c.l}</span>
          <input type="range" min={c.min} max={c.max} value={c.v} onChange={(e) => c.s(+e.target.value)} className="h-11 flex-1 accent-indigo-400" />
          <span className="w-10 text-right font-mono tabular-nums">{c.v}</span>
        </label>
      ))}
    </div>
  )
}

/** Experiment 3: gradient / shader-ish controls. */
function GradientLab() {
  const [hue, setHue] = useState(250)
  const [blur, setBlur] = useState(30)
  return (
    <div className="flex h-full min-h-64 flex-col gap-4">
      <div className="relative flex-1 overflow-hidden rounded-2xl bg-raised">
        <div
          className="absolute inset-[-20%] animate-[spin_12s_linear_infinite]"
          style={{
            background: `conic-gradient(from 0deg, hsl(${hue} 90% 60%), hsl(${hue + 80} 90% 60%), hsl(${hue + 160} 90% 60%), hsl(${hue} 90% 60%))`,
            filter: `blur(${blur}px)`,
          }}
          aria-hidden
        />
      </div>
      {[
        { l: 'Hue', v: hue, s: setHue, min: 0, max: 360 },
        { l: 'Blur', v: blur, s: setBlur, min: 0, max: 80 },
      ].map((c) => (
        <label key={c.l} className="flex items-center gap-3 text-sm text-muted">
          <span className="w-20">{c.l}</span>
          <input type="range" min={c.min} max={c.max} value={c.v} onChange={(e) => c.s(+e.target.value)} className="h-11 flex-1 accent-indigo-400" />
          <span className="w-10 text-right font-mono tabular-nums">{c.v}</span>
        </label>
      ))}
    </div>
  )
}

export default function Lab() {
  const items = [
    { t: 'Dot field', d: 'Canvas 2D · pointer repel', c: <DotField /> },
    { t: 'Spring physics', d: 'Framer Motion · live params', c: <SpringPlay /> },
    { t: 'Gradient lab', d: 'CSS · conic + blur', c: <GradientLab /> },
  ]
  return (
    <section id="lab" className="px-6 py-24 md:px-12 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeader eyebrow="Creative coding lab" title="Playground." />
        <div className="grid gap-4 lg:grid-cols-3">
          {items.map((i) => (
            <SpotlightCard key={i.t} className="flex flex-col p-4">
              <div className="flex-1">{i.c}</div>
              <div className="px-2 pb-2 pt-4">
                <h3 className="font-display text-xl font-bold">{i.t}</h3>
                <p className="mono-label mt-1">{i.d}</p>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  )
}
