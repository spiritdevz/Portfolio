import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Float, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { ACCENTS, type Accent, type Theme } from '@/hooks/useTheme'

interface Props {
  pointer: React.RefObject<{ x: number; y: number }>
  lowPower: boolean
  theme: Theme
  accent: Accent
}

function Particles({ count, color }: { count: number; color: string }) {
  const ref = useRef<THREE.Points>(null)
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 3 + Math.random() * 6
      const t = Math.random() * Math.PI * 2
      const p = Math.acos(2 * Math.random() - 1)
      a[i * 3] = r * Math.sin(p) * Math.cos(t)
      a[i * 3 + 1] = r * Math.sin(p) * Math.sin(t)
      a[i * 3 + 2] = r * Math.cos(p)
    }
    return a
  }, [count])
  useFrame((_, d) => {
    if (ref.current) ref.current.rotation.y += d * 0.03
  })
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.028} color={color} transparent opacity={0.65} sizeAttenuation depthWrite={false} />
    </points>
  )
}

export default function HeroScene({ pointer, lowPower, theme, accent }: Props) {
  const group = useRef<THREE.Group>(null)
  const knot = useRef<THREE.Mesh>(null)
  const l1 = useRef<THREE.Mesh>(null)
  const l2 = useRef<THREE.Mesh>(null)
  const isLight = theme === 'light'
  const bg = isLight ? '#f5f6fa' : '#050507'
  const pal = ACCENTS.find((a) => a.id === accent) ?? ACCENTS[0]

  useFrame((state, d) => {
    const g = group.current
    if (!g || !pointer.current) return
    const scroll = Math.min(window.scrollY / window.innerHeight, 1.5)
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, pointer.current.x * 0.6 + scroll * 1.2, 3, d)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -pointer.current.y * 0.4, 3, d)
    g.position.y = THREE.MathUtils.damp(g.position.y, scroll * 1.2, 3, d)
    if (knot.current) knot.current.rotation.z += d * 0.15

    if (accent === 'auto') {
      const t = (state.clock.elapsedTime * 0.04) % 1
      const m1 = l1.current?.material as THREE.MeshBasicMaterial | undefined
      const m2 = l2.current?.material as THREE.MeshBasicMaterial | undefined
      if (m1?.color) m1.color.setHSL(t, 0.85, 0.6).multiplyScalar(4)
      if (m2?.color) m2.color.setHSL((t + 0.35) % 1, 0.85, 0.6).multiplyScalar(4)
    }
  })

  return (
    <>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 6, 14]} />
      <ambientLight intensity={isLight ? 0.8 : 0.3} />
      <group ref={group}>
        <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.8}>
          <mesh ref={knot} scale={1.15}>
            <torusKnotGeometry args={[1, 0.34, lowPower ? 128 : 256, lowPower ? 20 : 48]} />
            <meshPhysicalMaterial
              color={isLight ? '#e2e8f0' : '#0b0b14'}
              metalness={isLight ? 0.85 : 1}
              roughness={isLight ? 0.16 : 0.12}
              iridescence={1}
              iridescenceIOR={1.6}
              iridescenceThicknessRange={[200, 900]}
              clearcoat={1}
              envMapIntensity={isLight ? 1.3 : 1.6}
            />
          </mesh>
        </Float>
      </group>
      <Particles count={lowPower ? 500 : 1800} color={pal.light1} />
      <Environment resolution={256} frames={accent === 'auto' ? Infinity : 1}>
        <Lightformer ref={l1} form="rect" intensity={4} color={pal.light1} position={[-5, 2, -2]} scale={[8, 3, 1]} />
        <Lightformer ref={l2} form="rect" intensity={4} color={pal.light2} position={[5, -1, 2]} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={3} color={pal.light3} position={[0, 4, 3]} scale={4} />
      </Environment>
    </>
  )
}
