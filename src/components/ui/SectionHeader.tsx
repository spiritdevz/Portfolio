import TextReveal from '@/components/motion/TextReveal'

export default function SectionHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-12 md:mb-16">
      <p className="mono-label mb-4 flex items-center gap-3">
        <span className="h-px w-8 bg-accent" aria-hidden />
        {eyebrow}
      </p>
      <TextReveal text={title} as="h2" className="font-display text-5xl font-bold md:text-7xl" />
    </div>
  )
}
