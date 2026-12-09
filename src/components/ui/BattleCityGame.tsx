import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Crosshair, Play, RotateCcw } from 'lucide-react'

type Dir = 'up' | 'down' | 'left' | 'right'
type Tile = 0 | 1 | 2 | 3 // 0=empty, 1=brick, 2=steel, 3=eagle

const VEC: Record<Dir, [number, number]> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
}
const DIRS: Dir[] = ['up', 'down', 'left', 'right']

const COLS = 18
const ROWS = 13
const TILE = 20
const W = COLS * TILE // 360
const H = ROWS * TILE // 260
const TANK = 18

// Classic-inspired Battle City map: 1=brick, 2=steel, 3=eagle base
const BASE_MAP: number[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 0],
  [0, 1, 1, 0, 1, 1, 0, 1, 2, 2, 1, 0, 1, 1, 0, 1, 1, 0],
  [0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [2, 0, 1, 1, 0, 2, 2, 0, 1, 1, 0, 2, 2, 0, 1, 1, 0, 2],
  [0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0],
  [0, 1, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 0],
  [0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 0, 1, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 1, 3, 3, 1, 0, 0, 0, 0, 0, 0, 0],
]

interface Enemy {
  x: number
  y: number
  dir: Dir
  hp: number
  heavy: boolean
  cd: number
  turn: number
  step: number
}

interface Bullet {
  x: number
  y: number
  vx: number
  vy: number
  fromPlayer: boolean
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  color: string
  size: number
}

export default function BattleCityGame() {
  const cv = useRef<HTMLCanvasElement>(null)
  const [phase, setPhase] = useState<'idle' | 'playing' | 'won' | 'lost'>('idle')
  const [hud, setHud] = useState({ score: 0, wave: 1, left: 6, lives: 3, reason: '' })
  const phaseRef = useRef(phase)
  phaseRef.current = phase

  const keys = useRef<Record<string, boolean>>({})
  const holdDir = useRef<Dir | null>(null)

  const state = useRef({
    map: BASE_MAP.map((r) => [...r]) as Tile[][],
    p: { x: 121, y: 241, dir: 'up' as Dir, cd: 0, invuln: 0, step: 0 },
    enemies: [] as Enemy[],
    bullets: [] as Bullet[],
    particles: [] as Particle[],
    queue: 6,
    spawnCd: 0,
    wave: 1,
    score: 0,
    lives: 3,
    eagleAlive: true,
    tick: 0,
  })

  const syncHud = (reason = '') => {
    const s = state.current
    setHud({ score: s.score, wave: s.wave, left: s.queue + s.enemies.length, lives: s.lives, reason })
  }

  const spawnExplosion = (x: number, y: number, big: boolean) => {
    const count = big ? 18 : 7
    const colors = big ? ['#fbbf24', '#f97316', '#ef4444', '#ffffff'] : ['#fbbf24', '#f97316', '#e4e4e7']
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2
      const sp = (big ? 1.2 : 0.7) + Math.random() * (big ? 2.4 : 1.4)
      state.current.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: big ? 22 + Math.random() * 14 : 10 + Math.random() * 8,
        max: big ? 36 : 18,
        color: colors[i % colors.length],
        size: big ? 2.5 + Math.random() * 2.5 : 1.8,
      })
    }
  }

  const shoot = () => {
    if (phaseRef.current !== 'playing') return
    const p = state.current.p
    if (p.cd > 0) return
    const [dx, dy] = VEC[p.dir]
    state.current.bullets.push({
      x: p.x + TANK / 2 + dx * 10,
      y: p.y + TANK / 2 + dy * 10,
      vx: dx * 4.4,
      vy: dy * 4.4,
      fromPlayer: true,
    })
    p.cd = 15
  }

  const startWave = (wave: number, keepScore: boolean) => {
    const prev = state.current
    const queue = 5 + wave
    state.current = {
      map: BASE_MAP.map((r) => [...r]) as Tile[][],
      p: { x: 121, y: 241, dir: 'up', cd: 0, invuln: 90, step: 0 },
      enemies: [],
      bullets: [],
      particles: [],
      queue,
      spawnCd: 15,
      wave,
      score: keepScore ? prev.score : 0,
      lives: keepScore ? prev.lives : 3,
      eagleAlive: true,
      tick: 0,
    }
    syncHud()
  }

  const reset = (startNow: boolean) => {
    startWave(1, false)
    setPhase(startNow ? 'playing' : 'idle')
  }

  useEffect(() => {
    reset(false)
    const c = cv.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    c.width = W * dpr
    c.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current !== 'playing') return
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault()
      keys.current[e.key.toLowerCase()] = true
      if (e.key === ' ') shoot()
    }
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    const blockedByMap = (x: number, y: number) => {
      if (x < 1 || y < 1 || x + TANK > W - 1 || y + TANK > H - 1) return true
      const c1 = Math.floor(x / TILE)
      const c2 = Math.floor((x + TANK - 1) / TILE)
      const r1 = Math.floor(y / TILE)
      const r2 = Math.floor((y + TANK - 1) / TILE)
      const m = state.current.map
      for (let r = r1; r <= r2; r++) {
        for (let col = c1; col <= c2; col++) {
          if (m[r]?.[col] && m[r][col] !== 0) return true
        }
      }
      return false
    }

    const overlaps = (ax: number, ay: number, bx: number, by: number) =>
      ax < bx + TANK && ax + TANK > bx && ay < by + TANK && ay + TANK > by

    const drawTank = (
      x: number,
      y: number,
      dir: Dir,
      hull: string,
      accent: string,
      step: number,
      blink = false,
    ) => {
      if (blink && Math.floor(state.current.tick / 4) % 2 === 0) return
      ctx.save()
      ctx.translate(x + TANK / 2, y + TANK / 2)
      const rot = dir === 'up' ? 0 : dir === 'right' ? Math.PI / 2 : dir === 'down' ? Math.PI : -Math.PI / 2
      ctx.rotate(rot)

      // Treads
      ctx.fillStyle = '#18181b'
      ctx.fillRect(-9, -8, 4, 16)
      ctx.fillRect(5, -8, 4, 16)
      ctx.fillStyle = '#52525b'
      const off = Math.floor(step / 3) % 2 === 0 ? 0 : 2
      for (let ty = -7 + off; ty < 7; ty += 4) {
        ctx.fillRect(-9, ty, 4, 1.5)
        ctx.fillRect(5, ty, 4, 1.5)
      }

      // Armored hull
      ctx.fillStyle = hull
      ctx.beginPath()
      ctx.roundRect(-6, -7, 12, 14, 2)
      ctx.fill()

      // Turret + cannon
      ctx.fillStyle = accent
      ctx.beginPath()
      ctx.arc(0, 0.5, 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillRect(-1.5, -10.5, 3, 9)
      ctx.restore()
    }

    const drawTile = (col: number, row: number, t: Tile) => {
      const x = col * TILE
      const y = row * TILE
      if (t === 1) {
        // Brick wall with mortar lines
        ctx.fillStyle = '#c2410c'
        ctx.fillRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1)
        ctx.fillStyle = '#ea580c'
        ctx.fillRect(x + 1, y + 1, 8, 8)
        ctx.fillRect(x + 11, y + 1, 8, 8)
        ctx.fillRect(x + 1, y + 11, 5, 8)
        ctx.fillRect(x + 8, y + 11, 11, 8)
        ctx.strokeStyle = '#431407'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(x, y + 10); ctx.lineTo(x + TILE, y + 10)
        ctx.moveTo(x + 10, y); ctx.lineTo(x + 10, y + 10)
        ctx.moveTo(x + 7, y + 10); ctx.lineTo(x + 7, y + TILE)
        ctx.stroke()
      } else if (t === 2) {
        // Steel wall
        ctx.fillStyle = '#64748b'
        ctx.fillRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1)
        ctx.fillStyle = '#cbd5e1'
        ctx.fillRect(x + 3, y + 3, TILE - 6, TILE - 6)
        ctx.fillStyle = '#94a3b8'
        ctx.fillRect(x + 5, y + 5, TILE - 10, TILE - 10)
      }
    }

    const drawEagle = (alive: boolean) => {
      const x = 8 * TILE
      const y = 12 * TILE
      ctx.fillStyle = alive ? '#1e1b4b' : '#27272a'
      ctx.fillRect(x, y, TILE * 2, TILE)
      ctx.strokeStyle = alive ? '#fbbf24' : '#71717a'
      ctx.lineWidth = 1.5
      ctx.strokeRect(x + 1, y + 1, TILE * 2 - 2, TILE - 2)
      // Stylized eagle emblem
      ctx.fillStyle = alive ? '#fbbf24' : '#52525b'
      ctx.beginPath()
      ctx.moveTo(x + 20, y + 3)
      ctx.lineTo(x + 33, y + 8)
      ctx.lineTo(x + 27, y + 16)
      ctx.lineTo(x + 20, y + 13)
      ctx.lineTo(x + 13, y + 16)
      ctx.lineTo(x + 7, y + 8)
      ctx.closePath()
      ctx.fill()
      if (!alive) {
        ctx.strokeStyle = '#ef4444'
        ctx.beginPath()
        ctx.moveTo(x + 6, y + 4); ctx.lineTo(x + 34, y + 16)
        ctx.moveTo(x + 34, y + 4); ctx.lineTo(x + 6, y + 16)
        ctx.stroke()
      }
    }

    let raf = 0
    const spawns = [
      { x: 1, y: 1 },
      { x: 171, y: 1 },
      { x: 341, y: 1 },
    ]

    const loop = () => {
      raf = requestAnimationFrame(loop)
      const s = state.current
      s.tick++

      if (phaseRef.current === 'playing') {
        if (s.p.cd > 0) s.p.cd--
        if (s.p.invuln > 0) s.p.invuln--

        // Spawn enemies up to 3 active at once
        if (s.queue > 0 && s.enemies.length < 3) {
          if (s.spawnCd > 0) s.spawnCd--
          else {
            const pt = spawns[(s.queue + s.wave) % spawns.length]
            const busy =
              overlaps(pt.x, pt.y, s.p.x, s.p.y) ||
              s.enemies.some((e) => overlaps(pt.x, pt.y, e.x, e.y))
            if (!busy) {
              const heavy = s.queue % 3 === 0 || s.wave >= 2
              s.enemies.push({
                x: pt.x,
                y: pt.y,
                dir: 'down',
                hp: heavy ? 2 : 1,
                heavy,
                cd: 45 + Math.floor(Math.random() * 45),
                turn: 35 + Math.floor(Math.random() * 40),
                step: 0,
              })
              s.queue--
              s.spawnCd = 95
              spawnExplosion(pt.x + 9, pt.y + 9, false)
              syncHud()
            }
          }
        }

        // Player movement
        const k = keys.current
        const dir: Dir | null =
          holdDir.current ??
          (k['arrowup'] || k['w']
            ? 'up'
            : k['arrowdown'] || k['s']
              ? 'down'
              : k['arrowleft'] || k['a']
                ? 'left'
                : k['arrowright'] || k['d']
                  ? 'right'
                  : null)
        if (dir) {
          s.p.dir = dir
          const [dx, dy] = VEC[dir]
          const nx = s.p.x + dx * 1.9
          const ny = s.p.y + dy * 1.9
          const hitEnemy = s.enemies.some((e) => overlaps(nx, ny, e.x, e.y))
          if (!blockedByMap(nx, ny) && !hitEnemy) {
            s.p.x = nx
            s.p.y = ny
            s.p.step++
          }
        }

        // Enemy AI
        for (let i = 0; i < s.enemies.length; i++) {
          const e = s.enemies[i]
          e.turn--
          e.cd--
          const [dx, dy] = VEC[e.dir]
          const speed = e.heavy ? 0.95 : 1.15
          const nx = e.x + dx * speed
          const ny = e.y + dy * speed
          const hitOther =
            overlaps(nx, ny, s.p.x, s.p.y) ||
            s.enemies.some((o, idx) => idx !== i && overlaps(nx, ny, o.x, o.y))

          if (blockedByMap(nx, ny) || hitOther || e.turn <= 0) {
            // Slight bias downward toward the eagle base
            const pool: Dir[] = Math.random() < 0.35 ? ['down', 'left', 'right'] : DIRS
            e.dir = pool[Math.floor(Math.random() * pool.length)]
            e.turn = 30 + Math.floor(Math.random() * 55)
          } else {
            e.x = nx
            e.y = ny
            e.step++
          }

          if (e.cd <= 0) {
            const [bx, by] = VEC[e.dir]
            s.bullets.push({
              x: e.x + TANK / 2 + bx * 10,
              y: e.y + TANK / 2 + by * 10,
              vx: bx * 3.1,
              vy: by * 3.1,
              fromPlayer: false,
            })
            e.cd = 65 + Math.floor(Math.random() * 65)
          }
        }

        // Bullet-vs-bullet cancellation
        for (let i = 0; i < s.bullets.length; i++) {
          for (let j = i + 1; j < s.bullets.length; j++) {
            const a = s.bullets[i]
            const b = s.bullets[j]
            if (a.fromPlayer !== b.fromPlayer && Math.hypot(a.x - b.x, a.y - b.y) < 7) {
              spawnExplosion((a.x + b.x) / 2, (a.y + b.y) / 2, false)
              a.x = -999
              b.x = -999
            }
          }
        }

        // Update bullets
        s.bullets = s.bullets.filter((b) => {
          if (b.x < -100) return false
          b.x += b.vx
          b.y += b.vy
          if (b.x < 1 || b.x > W - 1 || b.y < 1 || b.y > H - 1) {
            spawnExplosion(b.x, b.y, false)
            return false
          }

          const col = Math.floor(b.x / TILE)
          const row = Math.floor(b.y / TILE)
          const tile = s.map[row]?.[col]
          if (tile === 1) {
            s.map[row][col] = 0
            spawnExplosion(b.x, b.y, false)
            return false
          }
          if (tile === 2) {
            spawnExplosion(b.x, b.y, false)
            return false
          }
          if (tile === 3) {
            s.eagleAlive = false
            spawnExplosion(8 * TILE + 20, 12 * TILE + 10, true)
            syncHud('Base Destroyed!')
            setPhase('lost')
            return false
          }

          if (b.fromPlayer) {
            const ei = s.enemies.findIndex((e) => b.x > e.x && b.x < e.x + TANK && b.y > e.y && b.y < e.y + TANK)
            if (ei >= 0) {
              const target = s.enemies[ei]
              target.hp--
              if (target.hp <= 0) {
                spawnExplosion(target.x + 9, target.y + 9, true)
                s.enemies.splice(ei, 1)
                s.score += target.heavy ? 200 : 100
                if (s.enemies.length === 0 && s.queue === 0) {
                  if (s.wave >= 2) {
                    syncHud('All Waves Cleared!')
                    setPhase('won')
                  } else {
                    startWave(s.wave + 1, true)
                  }
                } else {
                  syncHud()
                }
              } else {
                spawnExplosion(b.x, b.y, false)
              }
              return false
            }
          } else if (
            s.p.invuln <= 0 &&
            b.x > s.p.x &&
            b.x < s.p.x + TANK &&
            b.y > s.p.y &&
            b.y < s.p.y + TANK
          ) {
            spawnExplosion(s.p.x + 9, s.p.y + 9, true)
            s.lives--
            if (s.lives <= 0) {
              syncHud('Tank Destroyed!')
              setPhase('lost')
            } else {
              s.p = { x: 121, y: 241, dir: 'up', cd: 0, invuln: 100, step: 0 }
              syncHud()
            }
            return false
          }
          return true
        })
      }

      // Particles
      s.particles = s.particles.filter((pt) => {
        pt.x += pt.vx
        pt.y += pt.vy
        pt.vx *= 0.94
        pt.vy *= 0.94
        pt.life--
        return pt.life > 0
      })

      // Render arena
      ctx.fillStyle = '#07070c'
      ctx.fillRect(0, 0, W, H)

      // Subtle tactical grid
      ctx.strokeStyle = 'rgba(255,255,255,0.03)'
      ctx.lineWidth = 1
      for (let gx = TILE; gx < W; gx += TILE) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke()
      }
      for (let gy = TILE; gy < H; gy += TILE) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke()
      }

      for (let r = 0; r < ROWS; r++) {
        for (let col = 0; col < COLS; col++) {
          const t = s.map[r][col]
          if (t === 1 || t === 2) drawTile(col, r, t)
        }
      }
      drawEagle(s.eagleAlive)

      // Player tank + invulnerability ring
      drawTank(s.p.x, s.p.y, s.p.dir, '#06b6d4', '#ecfeff', s.p.step, s.p.invuln > 0)
      if (s.p.invuln > 0) {
        ctx.strokeStyle = 'rgba(34,211,238,0.65)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(s.p.x + TANK / 2, s.p.y + TANK / 2, 12, 0, Math.PI * 2)
        ctx.stroke()
      }

      // Enemy tanks
      for (const e of s.enemies) {
        const hull = e.heavy && e.hp === 2 ? '#a855f7' : '#e11d48'
        const accent = e.heavy && e.hp === 2 ? '#fde047' : '#fda4af'
        drawTank(e.x, e.y, e.dir, hull, accent, e.step)
      }

      // Bullets
      for (const b of s.bullets) {
        ctx.fillStyle = b.fromPlayer ? '#ffffff' : '#fbbf24'
        ctx.beginPath()
        ctx.arc(b.x, b.y, 2.8, 0, Math.PI * 2)
        ctx.fill()
      }

      // Explosions
      for (const pt of s.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.max)
        ctx.fillStyle = pt.color
        ctx.beginPath()
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    loop()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  const padBtn = (dir: Dir, Icon: typeof ArrowUp, label: string) => (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => { e.preventDefault(); holdDir.current = dir }}
      onPointerUp={() => { holdDir.current = null }}
      onPointerLeave={() => { holdDir.current = null }}
      onPointerCancel={() => { holdDir.current = null }}
      className="flex h-10 w-10 touch-none select-none items-center justify-center rounded-xl border border-line bg-raised text-ink active:bg-accent active:text-white"
    >
      <Icon size={16} />
    </button>
  )

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-xs text-muted">
        <span>W{hud.wave} · SCORE {hud.score}</span>
        <span>ENEMIES {hud.left} · {'♥'.repeat(Math.max(hud.lives, 0))}</span>
      </div>

      <div className="relative aspect-[360/260] w-full overflow-hidden rounded-2xl border border-line bg-[#07070c]">
        <canvas ref={cv} role="img" aria-label="Playable Super Battle City tank game with destructible brick walls and eagle base" className="h-full w-full" />
        {phase !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-black/65 px-4 text-center backdrop-blur-[2px]">
            <p className="font-display text-xl font-bold text-white">
              {phase === 'idle' ? 'Super Battle City' : phase === 'won' ? 'Mission Complete!' : hud.reason || 'Game Over'}
            </p>
            <p className="font-mono text-[11px] text-zinc-300">
              {phase === 'idle'
                ? 'Defend the Eagle Base · Break brick walls · 2 Waves'
                : `Final Score: ${hud.score}`}
            </p>
            <button
              onClick={() => reset(true)}
              className="mt-1 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black"
            >
              {phase === 'idle' ? <Play size={14} /> : <RotateCcw size={14} />}
              {phase === 'idle' ? 'Start Mission' : 'Play again'}
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-1.5">
          {padBtn('left', ArrowLeft, 'Move left')}
          {padBtn('up', ArrowUp, 'Move up')}
          {padBtn('down', ArrowDown, 'Move down')}
          {padBtn('right', ArrowRight, 'Move right')}
        </div>
        <button
          type="button"
          onPointerDown={(e) => { e.preventDefault(); shoot() }}
          aria-label="Fire cannon"
          className="inline-flex h-10 touch-none select-none cursor-pointer items-center gap-1.5 rounded-xl bg-btnbg px-4 font-mono text-xs font-semibold text-btnink active:scale-95"
        >
          <Crosshair size={14} /> FIRE
        </button>
      </div>
    </div>
  )
}
