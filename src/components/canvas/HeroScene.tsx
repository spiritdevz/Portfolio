import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Float, Lightformer } from '@react-three/drei'
import * as THREE from 'three'

interface Props {
  pointer: React.RefObject<{ x: number; y: number }>
  lowPower: boolean
}

function Particles({ count }: { count: number }) {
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
      <pointsMaterial size={0.025} color="#8b8cff" transparent opacity={0.7} sizeAttenuation depthWrite={false} />
    </points>
  )
}

export default function HeroScene({ pointer, lowPower }: Props) {
  const group = useRef<THREE.Group>(null)
  const knot = useRef<THREE.Mesh>(null)

  useFrame((_, d) => {
    const g = group.current
    if (!g || !pointer.current) return
    const scroll = Math.min(window.scrollY / window.innerHeight, 1.5)
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, pointer.current.x * 0.6 + scroll * 1.2, 3, d)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -pointer.current.y * 0.4, 3, d)
    g.position.y = THREE.MathUtils.damp(g.position.y, scroll * 1.2, 3, d)
    if (knot.current) knot.current.rotation.z += d * 0.15
  })

  return (
    <>
      <color attach="background" args={['#050507']} />
      <fog attach="fog" args={['#050507', 6, 14]} />
      <ambientLight intensity={0.3} />
      <group ref={group}>
        <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.8}>
          <mesh ref={knot} scale={1.15}>
            <torusKnotGeometry args={[1, 0.34, lowPower ? 128 : 256, lowPower ? 20 : 48]} />
            <meshPhysicalMaterial
              color="#0b0b14"
              metalness={1}
              roughness={0.12}
              iridescence={1}
              iridescenceIOR={1.6}
              iridescenceThicknessRange={[200, 900]}
              clearcoat={1}
              envMapIntensity={1.6}
            />
          </mesh>
        </Float>
      </group>
      <Particles count={lowPower ? 500 : 1800} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={4} color="#6366f1" position={[-5, 2, -2]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={4} color="#22d3ee" position={[5, -1, 2]} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={3} color="#f0abfc" position={[0, 4, 3]} scale={4} />
      </Environment>
    </>
  )
}
