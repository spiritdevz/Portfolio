import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Github } from 'lucide-react'
import PageTransition from '@/components/motion/PageTransition'
import TextReveal from '@/components/motion/TextReveal'
import SpotlightCard from '@/components/motion/SpotlightCard'
import ArchitectureViewer from '@/components/ui/ArchitectureViewer'
import VideoPlayer from '@/components/ui/VideoPlayer'
import TechBadge from '@/components/ui/TechBadge'
import { getProject, projects } from '@/data/projects'
import { lenis } from '@/components/layout/SmoothScroll'

export default function ProjectDetail() {
  const { slug } = useParams()
  const project = getProject(slug)

  useEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
  }, [slug])

  if (!project) return <Navigate to="/" replace />
  const { caseStudy: cs } = project
  const next = projects[(projects.findIndex((p) => p.slug === project.slug) + 1) % projects.length]

  return (
    <PageTransition>
      <article className="px-6 pb-24 pt-32 md:px-12">
        <div className="mx-auto max-w-6xl">
          <Link to="/" className="mono-label inline-flex min-h-11 items-center gap-2 hover:text-ink">
            <ArrowLeft size={14} aria-hidden /> Back
          </Link>
          <p className="mono-label mt-8">{project.index} — {project.kind} — {project.year}</p>
          <p className="mt-2 text-sm text-muted">Role: {project.role}</p>
          <TextReveal as="h1" immediate text={project.title} className="mt-4 font-display text-[15vw] font-extrabold md:text-[9vw]" />
          <p className="mt-4 max-w-2xl text-xl text-muted">{project.tagline}</p>
          <div className="mt-6 flex flex-wrap gap-2">{project.stack.map((s) => <TechBadge key={s} label={s} />)}</div>
          <div className="mt-8 flex flex-wrap gap-3">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer" data-cursor="LIVE DEMO"
                className="beam inline-flex min-h-12 items-center gap-2 rounded-full bg-btnbg px-6 font-semibold text-btnink">
                Live demo <ArrowUpRight size={16} aria-hidden />
              </a>
            )}
            {project.repoUrl && (
              <a href={project.repoUrl} target="_blank" rel="noreferrer"
                className="glass inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-semibold">
                <Github size={16} aria-hidden /> Source
              </a>
            )}
          </div>

          <VideoPlayer src={project.video} cover={project.cover} label={`${project.title} demo`} className="mt-12 aspect-video rounded-[2rem]" />

          <section className="mt-24 grid gap-8 md:grid-cols-[200px_1fr]">
            <p className="mono-label">01 — The challenge</p>
            <p className="max-w-3xl font-display text-2xl font-semibold leading-snug md:text-4xl">{cs.challenge}</p>
          </section>

          <section className="mt-24">
            <p className="mono-label mb-6">02 — System & UX architecture</p>
            <ArchitectureViewer study={cs} />
          </section>

          <section className="mt-24">
            <p className="mono-label mb-6">03 — Engineering decisions</p>
            <div className="grid gap-4 md:grid-cols-3">
              {cs.decisions.map((d) => (
                <SpotlightCard key={d.title} className="p-6">
                  <h3 className="font-display text-xl font-bold">{d.title}</h3>
                  <p className="mt-2 text-muted">{d.why}</p>
                </SpotlightCard>
              ))}
            </div>
          </section>

          {cs.highlights && (
            <section className="mt-24">
              <p className="mono-label mb-6">04 — What I built</p>
              <div className="grid gap-4 md:grid-cols-2">
                {cs.highlights.map((g) => (
                  <SpotlightCard key={g.title} className="p-6">
                    <h3 className="font-display text-xl font-bold">{g.title}</h3>
                    <ul className="mt-4 space-y-3 text-sm text-muted">
                      {g.items.map((i) => (
                        <li key={i} className="flex gap-3">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent2" aria-hidden />
                          {i}
                        </li>
                      ))}
                    </ul>
                  </SpotlightCard>
                ))}
              </div>
            </section>
          )}

          <section className="mt-24">
            <p className="mono-label mb-6">{cs.highlights ? '05' : '04'} — Outcome</p>
            <p className="max-w-3xl text-xl">{cs.outcome}</p>
            {cs.metrics.length > 0 && (
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {cs.metrics.map((m) => (
                  <div key={m.label} className="border-t border-line pt-4">
                    <p className="font-display text-4xl font-bold tabular-nums md:text-6xl">{m.value}{m.suffix}</p>
                    <p className="mt-1 text-sm text-muted">{m.label}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <Link to={`/projects/${next.slug}`} data-cursor="NEXT" className="glass group mt-24 flex items-center justify-between rounded-[2rem] p-8 md:p-12">
            <div>
              <p className="mono-label">Next project</p>
              <p className="mt-2 font-display text-4xl font-bold md:text-6xl">{next.title}</p>
            </div>
            <ArrowUpRight className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" size={40} aria-hidden />
          </Link>
        </div>
      </article>
    </PageTransition>
  )
}
