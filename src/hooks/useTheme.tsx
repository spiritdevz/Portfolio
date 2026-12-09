import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Theme = 'dark' | 'light'
export type Accent = 'indigo' | 'emerald' | 'amber' | 'rose' | 'auto'

export const ACCENTS: { id: Accent; label: string; swatch: string; light1: string; light2: string; light3: string }[] = [
  { id: 'indigo', label: 'Cyber Indigo', swatch: '#6366f1', light1: '#6366f1', light2: '#22d3ee', light3: '#c084fc' },
  { id: 'emerald', label: 'Emerald Matrix', swatch: '#10b981', light1: '#10b981', light2: '#2dd4bf', light3: '#38bdf8' },
  { id: 'amber', label: 'Solar Amber', swatch: '#f59e0b', light1: '#f59e0b', light2: '#fb7185', light3: '#f97316' },
  { id: 'rose', label: 'Neon Rose', swatch: '#ec4899', light1: '#ec4899', light2: '#a78bfa', light3: '#f43f5e' },
  {
    id: 'auto',
    label: 'Auto Aurora Drift',
    swatch: 'conic-gradient(from 0deg, #6366f1, #22d3ee, #34d399, #fbbf24, #ec4899, #6366f1)',
    light1: '#6366f1',
    light2: '#22d3ee',
    light3: '#ec4899',
  },
]

interface ThemeContextValue {
  theme: Theme
  toggleTheme: () => void
  accent: Accent
  setAccent: (a: Accent) => void
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  toggleTheme: () => {},
  accent: 'indigo',
  setAccent: () => {},
})

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark'
  const saved = window.localStorage.getItem('portfolio-theme')
  return saved === 'light' || saved === 'dark' ? saved : 'dark'
}

function getInitialAccent(): Accent {
  if (typeof window === 'undefined') return 'indigo'
  const saved = window.localStorage.getItem('portfolio-accent')
  return saved === 'indigo' || saved === 'emerald' || saved === 'amber' || saved === 'rose' || saved === 'auto'
    ? saved
    : 'indigo'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [accent, setAccent] = useState<Accent>(getInitialAccent)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('portfolio-theme', theme)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f5f6fa' : '#050507')
  }, [theme])

  useEffect(() => {
    document.documentElement.dataset.accent = accent
    window.localStorage.setItem('portfolio-accent', accent)
  }, [accent])

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, accent, setAccent }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
