import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, ArrowUpRight, Sun, Moon, Palette } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { lenis } from './SmoothScroll'
import { profile } from '@/data/socials'
import { ACCENTS, useTheme } from '@/hooks/useTheme'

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
  const [paletteOpen, setPaletteOpen] = useState(false)
  const paletteRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { theme, toggleTheme, accent, setAccent } = useTheme()

  useEffect(() => {
    setOpen(false)
    setPaletteOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!paletteOpen) return
    const onDown = (e: PointerEvent) => {
      if (paletteRef.current && !paletteRef.current.contains(e.target as Node)) setPaletteOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPaletteOpen(false)
    }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [paletteOpen])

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

  const goHome = () => {
    setOpen(false)
    if (pathname === '/') {
      if (lenis) lenis.scrollTo(0)
      else window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      navigate('/')
      setTimeout(() => {
        if (lenis) lenis.scrollTo(0, { immediate: true })
        else window.scrollTo(0, 0)
      }, 100)
    }
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-lg focus:bg-btnbg focus:px-4 focus:py-2 focus:text-btnink"
      >
        Skip to content
      </a>
      <nav
        aria-label="Primary"
        className="glass flex w-full max-w-4xl items-center justify-between rounded-full py-2 pl-5 pr-2"
      >
        <Link to="/" onClick={goHome} className="font-display text-lg font-bold" aria-label="Home — scroll to top">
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
          <div ref={paletteRef} className="relative">
            <button
              onClick={() => setPaletteOpen((v) => !v)}
              aria-label="Choose accent color"
              aria-expanded={paletteOpen}
              title="Accent color"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink transition-transform hover:scale-105"
            >
              <Palette size={16} aria-hidden />
            </button>
            <AnimatePresence>
              {paletteOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  className="glass absolute right-0 top-12 flex items-center gap-2 rounded-full p-2"
                  role="group"
                  aria-label="Accent color palettes"
                >
                  {ACCENTS.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => { setAccent(a.id); setPaletteOpen(false) }}
                      aria-label={a.label}
                      aria-pressed={accent === a.id}
                      title={a.label}
                      style={{ background: a.swatch }}
                      className={`h-7 w-7 cursor-pointer rounded-full transition-transform hover:scale-110 ${
                        accent === a.id ? 'ring-2 ring-ink ring-offset-2 ring-offset-base' : ''
                      }`}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink transition-transform hover:scale-105"
          >
            {theme === 'dark' ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
          </button>
          <a
            href={profile.resume}
            target="_blank"
            rel="noreferrer"
            data-cursor="CV"
            className="hidden items-center gap-1 rounded-full bg-btnbg px-4 py-2 text-sm font-semibold text-btnink sm:inline-flex"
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
            <a
              href={profile.resume}
              target="_blank"
              rel="noreferrer"
              className="mt-2 block rounded-xl bg-btnbg px-4 py-3 text-center font-semibold text-btnink"
            >
              View Resume (PDF)
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
