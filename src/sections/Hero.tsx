import { lazy, Suspense } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import TextReveal from '@/components/motion/TextReveal'
import MagneticButton from '@/components/motion/MagneticButton'
import { lenis } from '@/components/layout/SmoothScroll'
import { profile } from '@/data/socials'
import { stackOrbit } from '@/data/experience'

const HeroCanvas = lazy(() => import('@/components/canvas/HeroCanvas'))

export default function Hero({ ready }: { ready: boolean }) {
  const toWorks = () => {
    const el = document.getElementById('works')
    if (!el) return
    if (lenis) lenis.scrollTo(el)
    else el.scrollIntoView({ behavior: 'smooth' })
  }
  const marquee = [...stackOrbit, ...stackOrbit]

  return (
    <section className="relative flex min-h-dvh flex-col justify-end overflow-hidden px-6 pb-10 pt-32 md:px-12">
      <div className="aurora" aria-hidden><i /><i /><i /></div>
      <Suspense fallback={null}>
        <HeroCanvas />
      </Suspense>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-base via-transparent to-base/40" aria-hidden />

      <div className="relative mx-auto w-full max-w-6xl">
        <p className="mono-label mb-6 flex items-center gap-2">
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          Available for work — {profile.location}
        </p>
        {ready && (
          <>
            <TextReveal
              as="h1"
              immediate
              text="I build systems, end to end."
              className="max-w-4xl font-display text-[13vw] font-extrabold md:text-[7.2vw]"
            />
            <p className="mt-6 max-w-xl text-lg text-muted">
              {profile.role} at UTAC THAI. From database and APIs to admin dashboards and polished UI — CRUD, Excel import/export, email, background jobs and access control. Maths & Computer Science, KMUTNB.
            </p>
          </>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <MagneticButton onClick={toWorks} data-cursor="VIEW" className="beam inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 font-semibold text-black">
            Selected works <ArrowDown size={16} aria-hidden />
          </MagneticButton>
          <a href={profile.resume} download className="glass inline-flex min-h-11 items-center gap-2 rounded-full px-7 py-4 font-semibold">
            Resume <ArrowUpRight size={16} aria-hidden />
          </a>
        </div>
      </div>

      <div className="relative -mx-6 mt-14 overflow-hidden border-y border-line py-4 md:-mx-12" aria-hidden>
        <div className="marquee gap-10 whitespace-nowrap font-display text-3xl text-muted/60">
          {marquee.map((s, i) => (
            <span key={i} className="mr-10">{s} <span className="text-accent">✦</span></span>
          ))}
        </div>
      </div>
    </section>
  )
}
