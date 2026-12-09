import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight } from 'lucide-react'
import SectionHeader from '@/components/ui/SectionHeader'
import TechBadge from '@/components/ui/TechBadge'
import VideoPlayer from '@/components/ui/VideoPlayer'
import { projects } from '@/data/projects'

gsap.registerPlugin(ScrollTrigger)

export default function SelectedWorks() {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const el = track.current
      if (!el) return
      const dist = () => el.scrollWidth - window.innerWidth + 96
      gsap.to(el, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section id="works" ref={root} className="overflow-hidden py-24 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:py-0">
      <div className="mx-auto w-full max-w-6xl px-6 md:px-12 lg:px-0 lg:pl-12">
        <SectionHeader eyebrow="Selected works" title="Case studies." />
      </div>
      <div ref={track} className="flex flex-col gap-6 px-6 md:px-12 lg:w-max lg:flex-row lg:gap-8 lg:pr-12">
        {projects.map((p) => (
          <Link
            key={p.slug}
            to={`/projects/${p.slug}`}
            data-cursor="VIEW CASE"
            className="glass group relative block overflow-hidden rounded-[2rem] lg:w-[min(62vw,820px)]"
          >
            <VideoPlayer
              src={p.video}
              cover={p.cover}
              label={`${p.title} demo`}
              className="aspect-[16/10] transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute left-5 top-5 font-display text-7xl font-extrabold text-white/80 mix-blend-overlay md:text-9xl">
              {p.index}
            </div>
            <div className="flex items-end justify-between gap-4 p-6 md:p-8">
              <div>
                <h3 className="font-display text-3xl font-bold md:text-4xl">{p.title}</h3>
                <p className="mt-1 text-muted">{p.tagline}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {p.stack.slice(0, 4).map((s) => <TechBadge key={s} label={s} />)}
                </div>
              </div>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-btnbg text-btnink transition-transform group-hover:rotate-45" aria-hidden>
                <ArrowUpRight />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
