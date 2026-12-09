export * from './project'

export interface SocialLink {
  label: string
  href: string
  handle: string
}

export interface ExperienceItem {
  period: string
  title: string
  org: string
  summary: string
}
