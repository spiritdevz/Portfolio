export interface ArchitectureNode {
  id: string
  label: string
  detail: string
  /** grid position 0-100 (percent) */
  x: number
  y: number
}

export interface ProjectMetric {
  label: string
  value: number
  suffix?: string
}

export interface CaseStudy {
  challenge: string
  decisions: { title: string; why: string }[]
  nodes: ArchitectureNode[]
  /** pairs of node ids */
  edges: [string, string][]
  outcome: string
  /** may be empty — section is hidden */
  metrics: ProjectMetric[]
  /** key features, shown as a list */
  highlights?: { title: string; items: string[] }[]
}

export interface Project {
  slug: string
  index: string
  title: string
  tagline: string
  role: string
  /** e.g. Internship / University project */
  kind: string
  year: string
  stack: string[]
  /** CSS gradient used as cover when no image/video is present */
  cover: string
  /** optional file in /public/videos */
  video?: string
  liveUrl?: string
  repoUrl?: string
  caseStudy: CaseStudy
}
