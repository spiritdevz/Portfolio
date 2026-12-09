import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { lenis } from './SmoothScroll'
import { profile } from '@/data/socials'

const links = [
  { id: 'about', label: 'About' },
  { id: 'works', label: 'Works' },
  { id: 'lab', label: 'Lab' },
  { id: 'contact', label: 'Contact' },
]

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#$%&'
function scramble(el: HTMLElement, text: string) {
  let frame = 0
  const id = setInterval(() => {
    el.textContent = text
      .split('')
      .map((c, i) => (i < frame / 2 ? c : CHARS[Math.floor(Math.random() * CHARS.length)]))
      .join('')
    if (++frame > text.length * 2) {
      clearInterval(id)
      el.textContent = text
    }
  }, 30)
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => setOpen(false), [pathname])

  const go = (id: string) => {
    setOpen(false)
    const scroll = () => {
      const el = document.getElementById(id)
      if (!el) return
      if (lenis) lenis.scrollTo(el, { offset: -20 })
      else el.scrollIntoView({ behavior: 'smooth' })
    }
    if (pathname !== '/') {
      navigate('/')
      setTimeout(scroll, 700)
    } else scroll()
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-black"
      >
        Skip to content
      </a>
      <nav
        aria-label="Primary"
        className="glass flex w-full max-w-4xl items-center justify-between rounded-full py-2 pl-5 pr-2"
      >
        <Link to="/" className="font-display text-lg font-bold" aria-label="Home">
          {profile.name.split(' ')[0]}<span className="text-accent">.</span>
        </Link>
        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.id}>
              <button
                onClick={() => go(l.id)}
                onMouseEnter={(e) => scramble(e.currentTarget, l.label)}
                className="cursor-pointer rounded-full px-4 py-2 font-mono text-xs uppercase tracking-widest text-muted transition-colors hover:text-ink"
              >
                {l.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <a
            href={profile.resume}
            download
            data-cursor="CV"
            className="hidden items-center gap-1 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black sm:inline-flex"
          >
            Resume <ArrowUpRight size={14} aria-hidden />
          </a>
          <button
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="flex h-11 w-11 items-center justify-center rounded-full md:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass absolute inset-x-4 top-20 rounded-3xl p-4 md:hidden"
          >
            {links.map((l) => (
              <button
                key={l.id}
                onClick={() => go(l.id)}
                className="block min-h-11 w-full rounded-xl px-4 py-3 text-left font-display text-2xl"
              >
                {l.label}
              </button>
            ))}
            <a href={profile.resume} download className="mt-2 block rounded-xl bg-white px-4 py-3 text-center font-semibold text-black">
              Download Resume
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
