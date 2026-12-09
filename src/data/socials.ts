import type { SocialLink } from '@/types'

export const profile = {
  name: 'Spirit Phothirak',
  role: 'Full-Stack Developer Intern',
  email: 'spiritphothirak@gmail.com',
  location: 'Bangkok, TH',
  timezone: 'Asia/Bangkok',
  resume: '/resume.pdf',
}

export const socials: SocialLink[] = [
  { label: 'GitHub', href: 'https://github.com/spiritdevz', handle: '@spiritdevz' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/spirit-phothirak', handle: 'in/spirit-phothirak' },
  { label: 'Email', href: `mailto:${profile.email}`, handle: profile.email },
]
