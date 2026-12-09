import { useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useIsTouch } from '@/hooks/useReducedMotion'

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'> {
  children: ReactNode
  strength?: number
}

export default function MagneticButton({ children, strength = 0.35, className = '', ...rest }: Props) {
  const ref = useRef<HTMLButtonElement>(null)
  const touch = useIsTouch()
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 })

  const move = (e: React.PointerEvent) => {
    if (touch || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const leave = () => { x.set(0); y.set(0) }

  return (
    <motion.button
      ref={ref}
      style={{ x, y }}
      whileTap={{ scale: 0.97 }}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`min-h-11 cursor-pointer ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  )
}
