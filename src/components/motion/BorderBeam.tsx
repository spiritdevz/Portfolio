import type { ReactNode } from 'react'

export default function BorderBeam({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`beam ${className}`}>{children}</div>
}
