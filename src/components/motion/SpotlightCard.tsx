import type { HTMLAttributes, PointerEvent, ReactNode } from 'react'

export default function SpotlightCard({
  children,
  className = '',
  ...rest
}: { children: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <div onPointerMove={move} className={`spotlight glass rounded-3xl ${className}`} {...rest}>
      {children}
    </div>
  )
}
