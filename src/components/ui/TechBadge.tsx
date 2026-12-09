export default function TechBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center whitespace-nowrap rounded-full border border-line bg-surface px-3 py-1 font-mono text-xs text-muted">
      {label}
    </span>
  )
}
