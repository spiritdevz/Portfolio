import { motion } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface Props {
  text: string
  as?: 'h1' | 'h2' | 'h3' | 'p'
  className?: string
  delay?: number
  /** animate on mount instead of on scroll (hero) */
  immediate?: boolean
}

/** Masked word-by-word reveal; each word slides up from its own clip box. */
export default function TextReveal({ text, as = 'h2', className = '', delay = 0, immediate }: Props) {
  const reduced = useReducedMotion()
  const Tag = motion[as]
  const words = text.split(' ')
  const trigger = immediate ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, margin: '-10% 0px' } }

  return (
    <Tag
      className={className}
      initial="hidden"
      aria-label={text}
      transition={{ staggerChildren: reduced ? 0 : 0.06, delayChildren: delay }}
      {...trigger}
    >
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className="inline-block"
            variants={{ hidden: { y: reduced ? 0 : '110%' }, show: { y: 0 } }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}
