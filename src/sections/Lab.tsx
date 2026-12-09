import { useEffect, useRef, useState } from 'react'
import { Play, RotateCcw } from 'lucide-react'
import SectionHeader from '@/components/ui/SectionHeader'
import SpotlightCard from '@/components/motion/SpotlightCard'
import BattleCityGame from '@/components/ui/BattleCityGame'
import PathfindingLab from '@/components/ui/PathfindingLab'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/* -------------------------------------------------------------------------- */
/* 1. Breakout — Web port of Spirit's C# WinForms university project          */
/* -------------------------------------------------------------------------- */
function BreakoutGame() {
  const cv = useRef<HTMLCanvasElement>(null)
  const [phase, setPhase] = useState<'idle' | 'playing' | 'won' | 'lost'>('idle')
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const phaseRef = useRef(phase)
  phaseRef.current = phase

  const state = useRef({
    px: 140,
    pw: 76,
    bx: 180,
    by: 195,
    vx: 2.3,
    vy: -2.6,
    bricks: [] as { x: number; y: number; w: number; h: number; alive: boolean; color: string }[],
    score: 0,
    lives: 3,
  })

  const reset = (startNow: boolean) => {
    const colors = ['#818cf8', '#38bdf8', '#34d399', '#fbbf24']
    const bricks: typeof state.current.bricks = []
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 7; c++) {
        bricks.push({ x: 14 + c * 48, y: 26 + r * 20, w: 42, h: 13, alive: true, color: colors[r] })
      }
    }
    state.current = { px: 142, pw: 76, bx: 180, by: 200, vx: 1.5, vy: -1.9, bricks, score: 0, lives: 3 }
    setScore(0)
    setLives(3)
    setPhase(startNow ? 'playing' : 'idle')
  }

  useEffect(() => {
    reset(false)
    const c = cv.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const W = 360, H = 260
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    c.width = W * dpr
    c.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    let raf = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const s = state.current

      if (phaseRef.current === 'playing') {
        s.bx += s.vx
        s.by += s.vy

        if (s.bx < 6) { s.bx = 6; s.vx = Math.abs(s.vx) }
        if (s.bx > W - 6) { s.bx = W - 6; s.vx = -Math.abs(s.vx) }
        if (s.by < 6) { s.by = 6; s.vy = Math.abs(s.vy) }

        // Angle-based paddle reflection
        if (s.vy > 0 && s.by >= H - 24 && s.by <= H - 12 && s.bx >= s.px - 4 && s.bx <= s.px + s.pw + 4) {
          const hit = (s.bx - (s.px + s.pw / 2)) / (s.pw / 2) // -1..1
          const speed = Math.min(Math.hypot(s.vx, s.vy) * 1.01, 3.3)
          const angle = hit * (Math.PI / 3)
          s.vx = Math.sin(angle) * speed
          s.vy = -Math.cos(angle) * speed
        }

        // Brick collisions
        for (const b of s.bricks) {
          if (!b.alive) continue
          if (s.bx + 5 > b.x && s.bx - 5 < b.x + b.w && s.by + 5 > b.y && s.by - 5 < b.y + b.h) {
            b.alive = false
            s.vy = -s.vy
            s.score += 10
            setScore(s.score)
            if (s.bricks.every((k) => !k.alive)) setPhase('won')
            break
          }
        }

        // Missed ball
        if (s.by > H + 10) {
          s.lives -= 1
          setLives(s.lives)
          if (s.lives <= 0) {
            setPhase('lost')
          } else {
            s.bx = s.px + s.pw / 2
            s.by = 195
            s.vx = (Math.random() > 0.5 ? 1 : -1) * 1.5
            s.vy = -1.9
          }
        }
      }

      // Render
      ctx.fillStyle = '#090910'
      ctx.fillRect(0, 0, W, H)
      for (const b of s.bricks) {
        if (!b.alive) continue
        ctx.fillStyle = b.color
        ctx.beginPath()
        ctx.roundRect(b.x, b.y, b.w, b.h, 4)
        ctx.fill()
      }
      ctx.fillStyle = '#f4f4f5'
      ctx.beginPath()
      ctx.roundRect(s.px, H - 18, s.pw, 9, 5)
      ctx.fill()
      ctx.fillStyle = '#22d3ee'
      ctx.beginPath()
      ctx.arc(s.bx, s.by, 5.5, 0, Math.PI * 2)
      ctx.fill()
    }
    loop()
    return () => cancelAnimationFrame(raf)
  }, [])

  const movePaddle = (clientX: number) => {
    const c = cv.current
    if (!c) return
    const r = c.getBoundingClientRect()
    const x = ((clientX - r.left) / r.width) * 360
    state.current.px = Math.max(4, Math.min(360 - state.current.pw - 4, x - state.current.pw / 2))
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between px-1 font-mono text-xs text-muted">
        <span>SCORE {score}</span>
        <span>LIVES {'♥'.repeat(Math.max(lives, 0))}</span>
      </div>
      <div className="relative aspect-[360/260] w-full overflow-hidden rounded-2xl border border-line bg-[#090910]">
        <canvas
          ref={cv}
          onPointerMove={(e) => movePaddle(e.clientX)}
          onPointerDown={(e) => {
            movePaddle(e.clientX)
            if (phase === 'idle') setPhase('playing')
          }}
          role="img"
          aria-label="Playable Breakout game canvas. Move pointer or drag finger to control paddle."
          className="h-full w-full touch-none"
        />
        {phase !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/60 backdrop-blur-[2px]">
            <p className="font-display text-xl font-bold text-white">
              {phase === 'idle' ? 'Breakout' : phase === 'won' ? 'Stage Clear!' : 'Game Over'}
            </p>
            <button
              onClick={() => reset(true)}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black"
            >
              {phase === 'idle' ? <Play size={14} /> : <RotateCcw size={14} />}
              {phase === 'idle' ? 'Play' : 'Play again'}
            </button>
            <p className="font-mono text-[11px] text-zinc-300">Move mouse or drag finger</p>
          </div>
        )}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* 3. Dot Field — Interactive Canvas 2D pointer repel                         */
/* -------------------------------------------------------------------------- */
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
          if (dist < 90 && dist > 0) { const f = (90 - dist) / 90; d.vx += (dx / dist) * f * 3; d.vy += (dy / dist) * f * 3 }
          d.vx += (d.ox - d.x) * 0.08; d.vy += (d.oy - d.y) * 0.08
          d.vx *= 0.82; d.vy *= 0.82
          d.x += d.vx; d.y += d.vy
        }
        const s = Math.min(Math.hypot(d.x - d.ox, d.y - d.oy) / 30, 1)
        ctx.fillStyle = `rgba(${100 - s * 65},${110 + s * 90},${245 - s * 20},${0.4 + s * 0.6})`
        ctx.beginPath(); ctx.arc(d.x, d.y, 1.8 + s * 1.6, 0, 6.283); ctx.fill()
      }
    }
    loop()
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); c.removeEventListener('pointermove', move); c.removeEventListener('pointerleave', leave) }
  }, [reduced])
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between px-1 font-mono text-xs text-muted">
        <span>MAGNETIC DOTS</span>
        <span>HOVER / DRAG</span>
      </div>
      <canvas ref={cv} aria-label="Interactive dot field: move your pointer or finger across it" role="img" className="aspect-[360/260] w-full flex-1 touch-none rounded-2xl border border-line bg-[#090910]" />
    </div>
  )
}

export default function Lab() {
  const items = [
    { t: 'Breakout', d: 'Web port of my C# WinForms project · Angle physics', c: <BreakoutGame /> },
    { t: 'Super Battle City', d: 'Web port of my C# WinForms project · Enemy AI & collision', c: <BattleCityGame /> },
    { t: 'Pathfinding visualizer', d: 'A* vs BFS shortest path · Draw walls & run', c: <PathfindingLab /> },
    { t: 'Magnetic dot field', d: 'Canvas 2D · Dots repel from your pointer or finger', c: <DotField /> },
  ]
  return (
    <section id="lab" className="px-6 py-24 md:px-12 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeader eyebrow="Interactive lab" title="Playable demos." />
        <div className="grid gap-5 md:grid-cols-2">
          {items.map((i) => (
            <SpotlightCard key={i.t} className="flex flex-col p-5">
              <div className="flex-1">{i.c}</div>
              <div className="px-1 pb-1 pt-4">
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
