import { Component, Suspense, useMemo, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import HeroScene from './HeroScene'
import { useMousePosition } from '@/hooks/useMousePosition'
import { useInViewport } from '@/hooks/useInViewport'
import { useIsTouch, useReducedMotion } from '@/hooks/useReducedMotion'
import { useTheme } from '@/hooks/useTheme'

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

/** Static fallback when WebGL is unavailable or motion is reduced. */
function Fallback() {
  return (
    <div aria-hidden className="absolute inset-0 flex items-center justify-center">
      <div
        className="h-[55vmin] w-[55vmin] rounded-full opacity-70 blur-2xl"
        style={{ background: 'conic-gradient(from 90deg,#6366f1,#22d3ee,#f0abfc,#6366f1)' }}
      />
    </div>
  )
}

export default function HeroCanvas() {
  const pointer = useMousePosition()
  const touch = useIsTouch()
  const reduced = useReducedMotion()
  const { theme, accent } = useTheme()
  const [ref, visible] = useInViewport<HTMLDivElement>()
  const ok = useMemo(hasWebGL, [])

  return (
    <div ref={ref} className="absolute inset-0">
      {!ok || reduced ? (
        <Fallback />
      ) : (
        <Boundary fallback={<Fallback />}>
          <Canvas
            dpr={touch ? [1, 1.5] : [1, 2]}
            frameloop={visible ? 'always' : 'never'}
            camera={{ position: [0, 0, 5.5], fov: 45 }}
            gl={{ antialias: !touch, powerPreference: 'high-performance' }}
            aria-hidden
          >
            <Suspense fallback={null}>
              <HeroScene pointer={pointer} lowPower={touch} theme={theme} accent={accent} />
            </Suspense>
          </Canvas>
        </Boundary>
      )}
    </div>
  )
}
