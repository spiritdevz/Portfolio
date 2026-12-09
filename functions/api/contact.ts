/// <reference types="@cloudflare/workers-types" />
// Cloudflare Pages Function: POST /api/contact
// Set env vars in Pages dashboard: RESEND_API_KEY, CONTACT_TO, CONTACT_FROM

interface Env {
  RESEND_API_KEY: string
  CONTACT_TO: string
  CONTACT_FROM: string
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let body: Record<string, string>
  try {
    body = await request.json()
  } catch {
    return json({ error: 'Invalid JSON' }, 400)
  }
  if (body.company) return json({ ok: true }) // honeypot
  const { name, email, message } = body
  if (!name || !/^\S+@\S+\.\S+$/.test(email ?? '') || (message ?? '').length < 10) {
    return json({ error: 'Invalid input' }, 422)
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: env.CONTACT_TO,
      reply_to: email,
      subject: `Portfolio contact from ${name}`,
      text: `${message}\n\n— ${name} <${email}>`,
    }),
  })
  return res.ok ? json({ ok: true }) : json({ error: 'Mail failed' }, 502)
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })
