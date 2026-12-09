import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import MagneticButton from '@/components/motion/MagneticButton'
import { profile, socials } from '@/data/socials'

export default function Footer() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }
  return (
    <footer className="relative overflow-hidden border-t border-line px-6 pb-10 pt-24 md:px-12">
      <div className="mx-auto max-w-6xl">
        <p className="mono-label mb-6">Have an idea?</p>
        <div className="flex flex-col items-start gap-8 md:flex-row md:items-end md:justify-between">
          <h2 className="font-display text-[13vw] font-extrabold leading-[0.9] md:text-[8vw]">
            Let's build<br />
            <span className="text-outline">something wild.</span>
          </h2>
          <MagneticButton onClick={copy} className="beam rounded-full bg-btnbg px-8 py-5 font-semibold text-btnink" data-cursor="COPY">
            <span className="flex items-center gap-2" aria-live="polite">
              {copied ? <Check size={18} /> : <Copy size={18} />}
              {copied ? 'Copied!' : profile.email}
            </span>
          </MagneticButton>
        </div>
        <div className="mt-20 flex flex-col gap-4 border-t border-line pt-6 text-sm text-muted md:flex-row md:justify-between">
          <span>© {new Date().getFullYear()} {profile.name}. Built with React, Three.js & GSAP.</span>
          <ul className="flex gap-6">
            {socials.map((s) => (
              <li key={s.label}>
                <a className="hover:text-ink" href={s.href} target="_blank" rel="noreferrer">{s.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
