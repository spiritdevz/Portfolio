import { useState } from 'react'
import { motion } from 'framer-motion'
import type { CaseStudy } from '@/types'

export default function ArchitectureViewer({ study }: { study: CaseStudy }) {
  const [final, setFinal] = useState(true)
  const [active, setActive] = useState<string>(study.nodes[0].id)
  const byId = Object.fromEntries(study.nodes.map((n) => [n.id, n]))
  const current = byId[active]

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="mono-label">System architecture</p>
        <div role="group" aria-label="View mode" className="glass flex rounded-full p-1 text-xs">
          {[
            { v: false, l: 'Wireframe' },
            { v: true, l: 'Final' },
          ].map((o) => (
            <button
              key={o.l}
              aria-pressed={final === o.v}
              onClick={() => setFinal(o.v)}
              className={`min-h-9 rounded-full px-4 font-mono uppercase tracking-wider transition-colors ${final === o.v ? 'bg-btnbg text-btnink' : 'text-muted'}`}
            >
              {o.l}
            </button>
          ))}
        </div>
      </div>

      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-line bg-raised sm:aspect-[16/8]">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {study.edges.map(([a, b], i) => (
            <motion.line
              key={i}
              x1={byId[a].x} y1={byId[a].y} x2={byId[b].x} y2={byId[b].y}
              stroke={final ? '#8b8cff' : '#71717a'}
              strokeWidth={1.5}
              strokeDasharray={final ? '4 4' : '2 3'}
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, delay: i * 0.15 }}
              className={final ? 'flow-line' : ''}
            />
          ))}
        </svg>
        {study.nodes.map((n) => (
          <button
            key={n.id}
            onClick={() => setActive(n.id)}
            onMouseEnter={() => setActive(n.id)}
            aria-pressed={active === n.id}
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
            className={`absolute min-h-11 -translate-x-1/2 -translate-y-1/2 rounded-2xl px-3 py-2 text-center text-xs transition-all sm:px-4 sm:text-sm ${
              final
                ? `glass ${active === n.id ? 'border-accent2 shadow-[0_0_30px_-5px_var(--accent-2)]' : ''}`
                : 'border border-dashed border-muted bg-transparent text-muted'
            }`}
          >
            <span className="block font-semibold">{n.label}</span>
          </button>
        ))}
      </div>
      <p className="mt-4 min-h-6 text-muted" aria-live="polite">
        <span className="font-mono text-accent2">{current.label}</span> — {current.detail}
      </p>
      <style>{`.flow-line{animation:dash 1.4s linear infinite}@keyframes dash{to{stroke-dashoffset:-16}}`}</style>
    </div>
  )
}
