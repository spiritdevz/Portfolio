import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { useInViewport } from '@/hooks/useInViewport'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface Props {
  src?: string
  poster?: string
  /** gradient shown when there is no video file yet */
  cover: string
  label: string
  className?: string
}

/** Lazy video: only loads/plays when in view, with a pause control. Falls back to gradient. */
export default function VideoPlayer({ src, poster, cover, label, className = '' }: Props) {
  const [wrap, visible] = useInViewport<HTMLDivElement>()
  const video = useRef<HTMLVideoElement>(null)
  const reduced = useReducedMotion()
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const v = video.current
    if (!v) return
    if (visible && !reduced) v.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
    else {
      v.pause()
      setPlaying(false)
    }
  }, [visible, reduced])

  const toggle = () => {
    const v = video.current
    if (!v) return
    if (v.paused) { void v.play(); setPlaying(true) } else { v.pause(); setPlaying(false) }
  }

  const showVideo = src && !failed
  return (
    <div ref={wrap} className={`relative overflow-hidden ${className}`} style={{ background: cover }}>
      {showVideo && (
        <>
          <video
            ref={video}
            src={visible ? src : undefined}
            poster={poster}
            muted
            loop
            playsInline
            preload="none"
            aria-label={label}
            onError={() => setFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <button
            onClick={toggle}
            aria-label={playing ? `Pause ${label}` : `Play ${label}`}
            className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur"
          >
            {playing ? <Pause size={16} /> : <Play size={16} />}
          </button>
        </>
      )}
    </div>
  )
}
