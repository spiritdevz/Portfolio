import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '@/hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

const TEXT =
  'I believe the web should feel alive. Every scroll, hover and transition is a chance to tell a story — engineered to run at sixty frames and open to everyone.'

/** Scroll-scrubbed manifesto: words light up as you scroll while a glass frame scales in. */
export default function Manifesto() {
  const root = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced || !root.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.mw', { opacity: 0.15 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'bottom 60%', scrub: true },
      })
      gsap.fromTo('.mframe', { scale: 0.82, borderRadius: 80 }, {
        scale: 1, borderRadius: 32, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'center center', scrub: true },
      })
    }, root)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section ref={root} className="px-4 py-24 md:px-12 md:py-40">
      <div className="mframe glass relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] p-8 md:p-20">
        <div className="aurora" aria-hidden><i /><i /><i /></div>
        <p className="mono-label relative mb-8">Manifesto</p>
        <p className="relative font-display text-3xl font-semibold leading-tight md:text-6xl">
          {TEXT.split(' ').map((w, i) => (
            <span key={i} className="mw inline-block pr-[0.25em]">{w}</span>
          ))}
        </p>
      </div>
    </section>
  )
}
