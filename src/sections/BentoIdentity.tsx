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

/** Interactive Mini Terminal: click chips or type commands (whoami, stack, utac, status). */
const COMMANDS: Record<string, string[]> = {
  whoami: ['Spirit Phothirak — Full-Stack Dev Intern', '4th-year Maths & CS @ KMUTNB'],
  stack: ['Backend: C#, .NET, Nest.js, SQL Server, Oracle', 'Frontend: MudBlazor, React, TypeScript'],
  utac: ['UTLAA: Rebuilt 8yo Angular SSO -> C# / .NET', 'Van Request: Queue job (80 -> 1 mail/req)'],
  status: ['Open for Full-Stack / Backend roles', 'Location: Bangkok, TH (UTC+7)'],
  help: ['Try: whoami, stack, utac, status, clear'],
}

function MiniTerminal() {
  const [cmd, setCmd] = useState('whoami')
  const [input, setInput] = useState('')
  const [lines, setLines] = useState<string[]>(COMMANDS.whoami)

  const run = (raw: string) => {
    const key = raw.trim().toLowerCase()
    if (!key) return
    if (key === 'clear') {
      setCmd('clear')
      setLines([])
      return
    }
    setCmd(key)
    setLines(COMMANDS[key] ?? [`command not found: ${key}`, 'type "help" for commands'])
  }

  return (
    <div className="flex h-full min-h-56 flex-col justify-between rounded-2xl border border-line bg-[#090910] p-4 font-mono text-xs text-zinc-100">
      <div>
        <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <span className="text-[10px] text-zinc-400">spirit@dev:~</span>
        </div>

        <div className="space-y-1.5" aria-live="polite">
          <p className="text-zinc-400">
            <span className="text-emerald-400">$</span> {cmd}
          </p>
          {lines.map((l, i) => (
            <p key={i} className="leading-relaxed text-cyan-200/95">
              {l}
            </p>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-2 border-t border-white/10 pt-2.5">
        <div className="flex flex-wrap gap-1.5">
          {(['whoami', 'stack', 'utac', 'status'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => run(k)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] transition-colors ${
                cmd === k ? 'bg-indigo-500 text-white' : 'bg-white/10 text-zinc-300 hover:bg-white/20'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            run(input)
            setInput('')
          }}
          className="flex items-center gap-1.5"
        >
          <span className="text-emerald-400" aria-hidden>$</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="type help..."
            aria-label="Terminal command input"
            className="w-full bg-transparent text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          />
        </form>
      </div>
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
            <MiniTerminal />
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
