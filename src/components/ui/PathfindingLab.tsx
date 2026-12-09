import { useEffect, useRef, useState } from 'react'
import { Play, Shuffle, Trash2 } from 'lucide-react'

type Algo = 'astar' | 'bfs'
type CellState = 0 | 1 | 2 | 3 // 0=empty, 1=wall, 2=visited, 3=path

const COLS = 18
const ROWS = 11
const START = { r: 5, c: 1 }
const GOAL = { r: 5, c: 16 }

const keyOf = (r: number, c: number) => `${r},${c}`

function makeGrid(withStarterWalls = true): CellState[][] {
  const g: CellState[][] = Array.from({ length: ROWS }, () => Array<CellState>(COLS).fill(0))
  if (withStarterWalls) {
    // Clean starter obstacle layout so users can hit Run immediately
    for (let r = 1; r <= 8; r++) g[r][6] = 1
    for (let r = 2; r <= 9; r++) g[r][11] = 1
    g[5][6] = 0
    g[2][11] = 0
  }
  return g
}

function solve(grid: CellState[][], algo: Algo) {
  const visitedOrder: [number, number][] = []
  const parent = new Map<string, [number, number]>()
  const seen = new Set<string>([keyOf(START.r, START.c)])
  const dirs = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ]

  let found = false

  if (algo === 'bfs') {
    const q: [number, number][] = [[START.r, START.c]]
    while (q.length) {
      const [r, c] = q.shift()!
      if (r === GOAL.r && c === GOAL.c) { found = true; break }
      if (!(r === START.r && c === START.c)) visitedOrder.push([r, c])
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc
        const k = keyOf(nr, nc)
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || grid[nr][nc] === 1 || seen.has(k)) continue
        seen.add(k)
        parent.set(k, [r, c])
        q.push([nr, nc])
      }
    }
  } else {
    // A* with Manhattan heuristic
    const gScore = new Map<string, number>([[keyOf(START.r, START.c), 0]])
    const open: { r: number; c: number; f: number }[] = [
      { r: START.r, c: START.c, f: Math.abs(GOAL.r - START.r) + Math.abs(GOAL.c - START.c) },
    ]
    const closed = new Set<string>()

    while (open.length) {
      open.sort((a, b) => a.f - b.f)
      const cur = open.shift()!
      const ck = keyOf(cur.r, cur.c)
      if (closed.has(ck)) continue
      closed.add(ck)
      if (cur.r === GOAL.r && cur.c === GOAL.c) { found = true; break }
      if (!(cur.r === START.r && cur.c === START.c)) visitedOrder.push([cur.r, cur.c])

      const baseG = gScore.get(ck) ?? 0
      for (const [dr, dc] of dirs) {
        const nr = cur.r + dr, nc = cur.c + dc
        const nk = keyOf(nr, nc)
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || grid[nr][nc] === 1 || closed.has(nk)) continue
        const ng = baseG + 1
        if (ng < (gScore.get(nk) ?? Infinity)) {
          gScore.set(nk, ng)
          parent.set(nk, [cur.r, cur.c])
          const h = Math.abs(GOAL.r - nr) + Math.abs(GOAL.c - nc)
          open.push({ r: nr, c: nc, f: ng + h })
        }
      }
    }
  }

  const path: [number, number][] = []
  if (found) {
    let cur: [number, number] | undefined = [GOAL.r, GOAL.c]
    while (cur) {
      const prev = parent.get(keyOf(cur[0], cur[1]))
      if (prev && !(prev[0] === START.r && prev[1] === START.c)) path.unshift(prev)
      cur = prev
    }
  }
  return { visitedOrder, path, found }
}

export default function PathfindingLab() {
  const [grid, setGrid] = useState<CellState[][]>(() => makeGrid(true))
  const [algo, setAlgo] = useState<Algo>('astar')
  const [running, setRunning] = useState(false)
  const [stats, setStats] = useState({ visited: 0, path: 0, status: 'Draw walls & press Run' })
  const drawing = useRef<0 | 1 | null>(null)
  const timer = useRef<number | null>(null)

  const stopTimer = () => {
    if (timer.current !== null) {
      window.clearInterval(timer.current)
      timer.current = null
    }
    setRunning(false)
  }

  useEffect(() => () => stopTimer(), [])

  const clearTrace = (g: CellState[][]) => g.map((row) => row.map((v) => (v === 1 ? 1 : 0)) as CellState[])

  const toggleCell = (r: number, c: number, force?: 0 | 1) => {
    if (running) return
    if ((r === START.r && c === START.c) || (r === GOAL.r && c === GOAL.c)) return
    setGrid((prev) => {
      const next = clearTrace(prev)
      const val = force !== undefined ? force : next[r][c] === 1 ? 0 : 1
      next[r][c] = val
      return next
    })
  }

  const run = () => {
    stopTimer()
    const clean = clearTrace(grid)
    setGrid(clean)
    const { visitedOrder, path, found } = solve(clean, algo)
    setRunning(true)
    setStats({ visited: 0, path: 0, status: `Running ${algo === 'astar' ? 'A*' : 'BFS'}...` })

    let vi = 0
    let pi = 0
    timer.current = window.setInterval(() => {
      if (vi < visitedOrder.length) {
        const batch = visitedOrder.slice(vi, vi + 3)
        vi += batch.length
        setGrid((prev) => {
          const next = prev.map((row) => [...row]) as CellState[][]
          for (const [r, c] of batch) next[r][c] = 2
          return next
        })
        setStats({ visited: vi, path: 0, status: `Exploring (${vi})` })
      } else if (pi < path.length) {
        const [r, c] = path[pi++]
        setGrid((prev) => {
          const next = prev.map((row) => [...row]) as CellState[][]
          next[r][c] = 3
          return next
        })
        setStats({ visited: visitedOrder.length, path: pi, status: 'Tracing shortest path...' })
      } else {
        stopTimer()
        setStats({
          visited: visitedOrder.length,
          path: found ? path.length + 1 : 0,
          status: found ? `Shortest path: ${path.length + 1} steps` : 'No path found!',
        })
      }
    }, 24)
  }

  const randomize = () => {
    stopTimer()
    const g = makeGrid(false)
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if ((r === START.r && c === START.c) || (r === GOAL.r && c === GOAL.c)) continue
        if (Math.random() < 0.27) g[r][c] = 1
      }
    }
    setGrid(g)
    setStats({ visited: 0, path: 0, status: 'Random maze ready' })
  }

  const clearAll = () => {
    stopTimer()
    setGrid(makeGrid(false))
    setStats({ visited: 0, path: 0, status: 'Cleared · Draw walls' })
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between gap-2 px-1 font-mono text-xs text-muted">
        <span className="truncate">{stats.status}</span>
        <span>VISITED {stats.visited}</span>
      </div>

      <div
        onPointerUp={() => { drawing.current = null }}
        onPointerLeave={() => { drawing.current = null }}
        className="grid aspect-[360/220] w-full touch-none select-none overflow-hidden rounded-2xl border border-line bg-[#090910] p-1.5"
        style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`, gap: '2px' }}
        role="grid"
        aria-label="Pathfinding grid. Click or drag cells to draw walls."
      >
        {grid.map((row, r) =>
          row.map((cell, c) => {
            const isStart = r === START.r && c === START.c
            const isGoal = r === GOAL.r && c === GOAL.c
            const bg = isStart
              ? 'bg-emerald-400'
              : isGoal
                ? 'bg-rose-500'
                : cell === 1
                  ? 'bg-zinc-600'
                  : cell === 3
                    ? 'bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.8)]'
                    : cell === 2
                      ? 'bg-accent/55'
                      : 'bg-white/[0.04] hover:bg-white/15'
            return (
              <div
                key={`${r}-${c}`}
                role="gridcell"
                onPointerDown={() => {
                  const nextVal: 0 | 1 = cell === 1 ? 0 : 1
                  drawing.current = nextVal
                  toggleCell(r, c, nextVal)
                }}
                onPointerEnter={() => {
                  if (drawing.current !== null) toggleCell(r, c, drawing.current)
                }}
                className={`rounded-[3px] transition-colors duration-150 ${bg}`}
              />
            )
          }),
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-1 rounded-xl border border-line bg-raised p-1">
          {([
            { id: 'astar', label: 'A*' },
            { id: 'bfs', label: 'BFS' },
          ] as const).map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => { stopTimer(); setAlgo(a.id) }}
              className={`cursor-pointer rounded-lg px-2.5 py-1 font-mono text-xs transition-colors ${
                algo === a.id ? 'bg-btnbg font-semibold text-btnink' : 'text-muted hover:text-ink'
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={randomize}
            aria-label="Generate random maze"
            title="Random maze"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-line bg-raised text-ink hover:border-accent"
          >
            <Shuffle size={14} />
          </button>
          <button
            type="button"
            onClick={clearAll}
            aria-label="Clear walls"
            title="Clear"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-line bg-raised text-ink hover:border-accent"
          >
            <Trash2 size={14} />
          </button>
          <button
            type="button"
            onClick={run}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-btnbg px-3.5 font-mono text-xs font-semibold text-btnink active:scale-95"
          >
            <Play size={13} /> RUN
          </button>
        </div>
      </div>
    </div>
  )
}
