import { useState, type FormEvent } from 'react'
import { Loader2, Send } from 'lucide-react'
import SectionHeader from '@/components/ui/SectionHeader'
import SpotlightCard from '@/components/motion/SpotlightCard'
import { profile } from '@/data/socials'

type Status = 'idle' | 'sending' | 'ok' | 'error'

export default function Contact() {
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>
    const errs: Record<string, string> = {}
    if (!data.name?.trim()) errs.name = 'Please enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(data.email ?? '')) errs.email = 'Enter a valid email address.'
    if ((data.message ?? '').trim().length < 10) errs.message = 'Message should be at least 10 characters.'
    setErrors(errs)
    if (Object.keys(errs).length) return

    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error()
      setStatus('ok')
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  const field = 'w-full rounded-xl border border-line bg-raised px-4 py-3 text-ink placeholder:text-muted/60 focus:border-accent2 focus:outline-none'

  return (
    <section id="contact" className="px-6 py-24 md:px-12 md:py-32">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <SectionHeader eyebrow="Contact" title="Say hello." />
          <p className="max-w-md text-muted">
            Open to internships, full-time roles and freelance projects. Or just email me at{' '}
            <a className="text-ink underline decoration-accent underline-offset-4" href={`mailto:${profile.email}`}>{profile.email}</a>.
          </p>
        </div>
        <SpotlightCard className="p-6 md:p-8">
          <form onSubmit={submit} noValidate className="space-y-5">
            <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            {[
              { n: 'name', l: 'Name', t: 'text', ac: 'name' },
              { n: 'email', l: 'Email', t: 'email', ac: 'email' },
            ].map((f) => (
              <div key={f.n}>
                <label htmlFor={f.n} className="mb-2 block text-sm">{f.l}</label>
                <input id={f.n} name={f.n} type={f.t} autoComplete={f.ac} className={field}
                  aria-invalid={!!errors[f.n]} aria-describedby={errors[f.n] ? `${f.n}-err` : undefined} />
                {errors[f.n] && <p id={`${f.n}-err`} className="mt-1 text-sm text-rose-400">{errors[f.n]}</p>}
              </div>
            ))}
            <div>
              <label htmlFor="message" className="mb-2 block text-sm">Message</label>
              <textarea id="message" name="message" rows={5} className={field}
                aria-invalid={!!errors.message} aria-describedby={errors.message ? 'message-err' : undefined} />
              {errors.message && <p id="message-err" className="mt-1 text-sm text-rose-400">{errors.message}</p>}
            </div>
            <button
              type="submit" disabled={status === 'sending'} data-cursor="SEND"
              className="beam inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 font-semibold text-black disabled:opacity-60"
            >
              {status === 'sending' ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
            <p role="status" aria-live="polite" className="min-h-6 text-sm">
              {status === 'ok' && <span className="text-emerald-400">Thanks! Your message was sent.</span>}
              {status === 'error' && <span className="text-rose-400">Something went wrong. Please email me directly.</span>}
            </p>
          </form>
        </SpotlightCard>
      </div>
    </section>
  )
}
