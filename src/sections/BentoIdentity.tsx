import { useEffect, useRef, useState } from 'react'
import { animate, useInView } from 'framer-motion'
import SectionHeader from '@/components/ui/SectionHeader'
import SpotlightCard from '@/components/motion/SpotlightCard'
import TechBadge from '@/components/ui/TechBadge'
import { experience, stackOrbit } from '@/data/experience'
import { profile } from '@/data/socials'
import portrait from '@/assets/profile.jpg'

function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  useEffect(() => {
    if (!inView || !ref.current) return
    const c = animate(0, to, {
      duration: 1.6,
      ease: 'easeOut',
      onUpdate: (v) => { if (ref.current) ref.current.textContent = Math.round(v) + suffix },
    })
    return () => c.stop()
  }, [inView, to, suffix])
  return <span ref={ref} className="tabular-nums">0{suffix}</span>
}

function Clock() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = () =>
      setT(new Intl.DateTimeFormat('en-GB', { timeZone: profile.timezone, hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date()))
    f()
    const id = setInterval(f, 1000)
    return () => clearInterval(id)
  }, [])
  return <span className="font-mono text-4xl tabular-nums">{t}</span>
}

/** Design-to-code slider: keyboard-accessible range input drives a clip-path. */
function CompareSlider() {
  const [v, setV] = useState(50)
  return (
    <div className="relative h-full min-h-56 overflow-hidden rounded-2xl border border-line">
      <div className="absolute inset-0 grid place-items-center bg-raised p-4">
        <pre className="font-mono text-xs text-accent2 sm:text-sm">{`<Card
  elevation="glass"
  motion="spring"
/>`}</pre>
      </div>
      <div
        className="absolute inset-0 grid place-items-center bg-gradient-to-br from-indigo-500/30 to-cyan-400/30 p-4"
        style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }}
      >
        <div className="glass w-2/3 rounded-2xl p-4 text-center">
          <div className="mx-auto mb-2 h-2 w-1/2 rounded bg-white/60" />
          <div className="mx-auto h-2 w-3/4 rounded bg-white/30" />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-y-0 w-px bg-white" style={{ left: `${v}%` }} aria-hidden />
      <input
        type="range" min={0} max={100} value={v}
        onChange={(e) => setV(+e.target.value)}
        aria-label="Compare design and code"
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
      <span className="mono-label absolute left-3 top-3 text-white">Design</span>
      <span className="mono-label absolute right-3 top-3">Code</span>
    </div>
  )
}

export default function BentoIdentity() {
  const metrics = [
    { v: 5, s: '', l: 'Projects showcased' },
    { v: 4, s: '', l: 'Dashboards in UTLAA' },
    { v: 8, s: '', l: 'Years of legacy replaced' },
  ]
  return (
    <section id="about" className="px-6 py-24 md:px-12 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeader eyebrow="Identity & Arsenal" title="Design meets engineering." />
        <div className="grid auto-rows-[minmax(180px,auto)] gap-4 md:grid-cols-6">
          <SpotlightCard className="p-8 md:col-span-4 md:row-span-2">
            <p className="mono-label mb-4">About</p>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <img src={portrait} alt={`Portrait of ${profile.name}`} width={160} height={213} loading="lazy" className="h-52 w-40 shrink-0 rounded-2xl object-cover object-top" />
              <p className="font-display text-2xl font-semibold leading-snug md:text-3xl">
                I'm {profile.name}, a final-year Maths & Computer Science student and IT intern on the MES team at UTAC THAI. I build full-stack systems: backend APIs, databases, admin UIs, dashboards and deployment.
              </p>
            </div>
            <ul className="mt-8 space-y-4">
              {experience.map((e) => (
                <li key={e.title} className="grid gap-1 border-t border-line pt-4 sm:grid-cols-[130px_1fr]">
                  <span className="mono-label">{e.period}</span>
                  <div>
                    <p className="font-semibold">{e.title} <span className="text-muted">· {e.org}</span></p>
                    <p className="text-sm text-muted">{e.summary}</p>
                  </div>
                </li>
              ))}
            </ul>
          </SpotlightCard>

          <SpotlightCard className="flex flex-col justify-between p-8 md:col-span-2">
            <p className="mono-label">Local time · {profile.location}</p>
            <Clock />
            <p className="flex items-center gap-2 text-sm text-muted">
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden /> Open to opportunities
            </p>
          </SpotlightCard>

          <SpotlightCard className="p-4 md:col-span-2">
            <CompareSlider />
          </SpotlightCard>

          <SpotlightCard className="p-8 md:col-span-3">
            <p className="mono-label mb-4">Arsenal</p>
            <div className="flex flex-wrap gap-2">
              {stackOrbit.map((s) => <TechBadge key={s} label={s} />)}
            </div>
          </SpotlightCard>

          <SpotlightCard className="grid grid-cols-3 gap-2 p-8 md:col-span-3">
            {metrics.map((m) => (
              <div key={m.l}>
                <p className="font-display text-4xl font-bold md:text-5xl"><Counter to={m.v} suffix={m.s} /></p>
                <p className="mt-1 text-xs text-muted">{m.l}</p>
              </div>
            ))}
          </SpotlightCard>
        </div>
      </div>
    </section>
  )
}
