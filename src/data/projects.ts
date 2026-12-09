import type { Project } from '@/types'

export const projects: Project[] = [
  {
    slug: 'utlaa-sso',
    index: '01',
    title: 'UTLAA — SSO',
    tagline:
      'Authentication & Authorization · Application Access Permission Management System for internal organization.',
    role: 'Full-stack developer (C#, MudBlazor)',
    kind: 'Internship · UTAC THAI, MES Team',
    year: '2026',
    stack: ['C#', '.NET', 'MudBlazor', 'REST API', 'Excel Import/Export', 'Email', 'Background Jobs', 'IIS'],
    cover: 'linear-gradient(135deg,#0c4a6e 0%,#0ea5e9 50%,#a5f3fc 100%)',
    caseStudy: {
      challenge:
        'A factory runs dozens of internal applications, and each one made employees remember its own password and managed its own access. UTLAA centralises it: one place to add people, create application menus, define roles and grant permissions. Other apps simply call the API to check what a user may do. The previous version was an 8-year-old Angular app, so I rebuilt it in C# with a new UI and better performance.',
      decisions: [
        { title: 'Central permission API', why: 'Applications stop owning auth. They call one API to check access, so rules change in one place.' },
        { title: 'Rebuild Angular as C# + MudBlazor', why: 'A modern, maintainable stack with a consistent component library and a faster UI.' },
        { title: 'SSR-number confirmation and Audit Trail', why: 'Every change is tied to an approval number and logged: who, what, when and old value to new value.' },
        { title: 'Excel bulk import with validation', why: 'Bulk-add users with Passed, Not Found and Duplicate checks before anything is saved.' },
      ],
      nodes: [
        { id: 'admin', label: 'Admin / Employee', detail: 'Logs in, manages users, roles and menus', x: 10, y: 50 },
        { id: 'web', label: 'UTLAA Web', detail: 'MudBlazor admin UI, dashboards, import/export', x: 38, y: 22 },
        { id: 'api', label: 'SSO / Permission API', detail: 'Authentication, roles, permissions, menus', x: 45, y: 78 },
        { id: 'db', label: 'Database + Jobs + Mail', detail: 'Audit trail, scheduled jobs, forgot-password email', x: 85, y: 22 },
        { id: 'apps', label: 'Factory Applications', detail: 'Call the API to check access', x: 88, y: 78 },
      ],
      edges: [['admin', 'web'], ['web', 'api'], ['api', 'db'], ['api', 'apps']],
      outcome:
        'The company gets centralised access control for its internal apps, with traceable changes and a documented admin workflow, replacing the legacy Angular version.',
      metrics: [
        { label: 'Dashboards', value: 4 },
        { label: 'Years of legacy replaced', value: 8 },
        { label: 'Pages of admin manual', value: 100, suffix: '+' },
      ],
      highlights: [
        {
          title: 'Access control core',
          items: [
            'Applications: create, edit and delete apps, with their Role, Permission and Menu-tree management',
            'Role management with user assignment, including bulk add via Excel import with validation',
            'User Profile for employees and outsourced staff, admin rights, and copying permissions from another user',
            'SSR-number confirmation on every change, with a filterable Audit Trail showing old and new values',
            'Manage User Resign for staff who leave',
          ],
        },
        {
          title: 'Accounts and email',
          items: [
            'Adding a new admin sends an email so they set their own password. The current admin never sees or sets it',
            'Forgot password and change password flows',
          ],
        },
        {
          title: 'Dashboards and data',
          items: [
            'Four dashboards: User, Application, SSR and Common Report',
            'Excel and CSV export, with CRUD pages and data tables throughout',
          ],
        },
        {
          title: 'Automation',
          items: [
            'Several scheduled jobs that call APIs automatically',
            'Jobs that send consolidated summary emails for other processes',
          ],
        },
      ],
    },
  },
  {
    slug: 'van-request',
    index: '02',
    title: 'Van Request System',
    tagline: 'Vehicle booking web app for visitor and site-tour requests, improved with searchable dropdowns and batched email notifications.',
    role: 'Developer (improvements and notification redesign)',
    kind: 'Internship · UTAC THAI',
    year: '2026',
    stack: ['Web App', 'Database', 'Scheduled Job', 'Email'],
    cover: 'linear-gradient(135deg,#1c1917 0%,#eab308 50%,#fef9c3 100%)',
    caseStudy: {
      challenge:
        'Staff use the system to request a van when visitors or guests come to view the site. Admins had to pick from long, plain dropdowns, and every edit to a booking or its details sent admins an email straight away. That meant roughly 30 to 80 emails a day, so important changes were buried.',
      decisions: [
        { title: 'Searchable autocomplete dropdowns', why: 'Admins type to filter instead of scrolling through a long list.' },
        { title: 'Dual-write to a notification queue table', why: 'Each change is saved to the main data and also to a new table of pending emails, so saving stays instant.' },
        { title: 'Scheduled job that groups by request ID', why: 'A job sweeps the queue and sends one email per request ID covering all of its changes, instead of one email per edit.' },
      ],
      nodes: [
        { id: 'user', label: 'Admin edits booking', detail: 'Change vehicle or details', x: 10, y: 50 },
        { id: 'main', label: 'Request data', detail: 'Saved immediately', x: 42, y: 22 },
        { id: 'queue', label: 'Email queue table', detail: 'Pending notifications, same save', x: 42, y: 78 },
        { id: 'job', label: 'Scheduled job', detail: 'Groups changes by request ID', x: 74, y: 78 },
        { id: 'mail', label: 'One email per request', detail: 'Sent to admins', x: 90, y: 40 },
      ],
      edges: [['user', 'main'], ['user', 'queue'], ['queue', 'job'], ['job', 'mail']],
      outcome:
        'Admins receive one consolidated email per request ID instead of 30–80 separate messages a day, and can quickly search options in dropdowns by typing.',
      metrics: [
        { label: 'Peak emails/day before batching', value: 80 },
        { label: 'Consolidated email per request', value: 1 },
      ],
    },
  },
  {
    slug: 'restaurant-web-app',
    index: '03',
    title: 'Restaurant Order System',
    tagline: 'Full-stack web app for restaurant orders and inventory that cuts manual errors during peak hours.',
    role: 'Full-stack developer',
    kind: 'University project · Web Application Programming',
    year: '2025',
    stack: ['React', 'Redux Toolkit', 'Nest.js', 'MongoDB', 'MySQL', 'Tailwind CSS'],
    cover: 'linear-gradient(135deg,#431407 0%,#f97316 55%,#fde68a 100%)',
    caseStudy: {
      challenge:
        'Restaurants lose time and make mistakes handling orders and stock by hand when it gets busy. The goal was a system that makes order flow and data management simple.',
      decisions: [
        { title: 'Nest.js REST API', why: 'A structured, scalable backend for orders and inventory.' },
        { title: 'React + Redux Toolkit', why: 'Predictable state across the ordering flow.' },
        { title: 'Manual end-to-end testing', why: 'Verified the ordering flow for calculation accuracy.' },
      ],
      nodes: [
        { id: 'ui', label: 'React UI', detail: 'Tailwind CSS, Redux Toolkit state', x: 12, y: 50 },
        { id: 'api', label: 'Nest.js API', detail: 'REST endpoints and CRUD', x: 48, y: 50 },
        { id: 'db', label: 'Database', detail: 'MongoDB and MySQL', x: 86, y: 50 },
      ],
      edges: [['ui', 'api'], ['api', 'db']],
      outcome: 'A working CRUD system for orders and inventory, with the ordering flow tested end to end.',
      metrics: [{ label: 'Calculation accuracy in manual E2E testing', value: 100, suffix: '%' }],
    },
  },
  {
    slug: 'nuclear-medicine-system',
    index: '04',
    title: 'Nuclear Medicine Management System',
    tagline: 'System analysis and UI/UX design for a hospital department.',
    role: 'System analyst & UI/UX designer',
    kind: 'University project · Systems Analysis and Design',
    year: '2024',
    stack: ['Figma', 'DFD', 'ER Diagram', 'System Workflow'],
    cover: 'linear-gradient(135deg,#1e1b4b 0%,#6366f1 50%,#67e8f9 100%)',
    caseStudy: {
      challenge:
        'Patient registration and radiopharmaceutical tracking in a hospital department needed a clear system design and a prototype easy enough for medical staff to use.',
      decisions: [
        { title: 'Workflow analysis first', why: 'Studied the real registration and tracking process before drawing anything.' },
        { title: 'DFD and ER modelling', why: 'Mapped data flow and database structure.' },
        { title: 'High-fidelity Figma prototype', why: 'Streamlines administrative tasks for medical staff.' },
      ],
      nodes: [
        { id: 'study', label: 'Workflow Study', detail: 'Registration and tracking', x: 10, y: 50 },
        { id: 'model', label: 'DFD / ER', detail: 'Data flow and database', x: 38, y: 50 },
        { id: 'proto', label: 'Figma Prototype', detail: 'Interactive, high fidelity', x: 66, y: 50 },
        { id: 'staff', label: 'Medical Staff', detail: 'Target users', x: 90, y: 50 },
      ],
      edges: [['study', 'model'], ['model', 'proto'], ['proto', 'staff']],
      outcome: 'A complete system design (DFD, ER) and an interactive prototype for the department.',
      metrics: [],
    },
  },
  {
    slug: 'csharp-games',
    index: '05',
    title: 'Super Battle City & Breakout',
    tagline: 'Two classic arcade games written in C# Windows Forms.',
    role: 'Developer',
    kind: 'University project · Programming Fundamentals',
    year: '2024',
    stack: ['C#', '.NET', 'Windows Forms', 'OOP'],
    cover: 'linear-gradient(135deg,#14532d 0%,#22c55e 50%,#fef08a 100%)',
    caseStudy: {
      challenge:
        'Apply object-oriented programming to real-time games: enemy behaviour, collisions and physics all have to feel right.',
      decisions: [
        { title: 'Enemy AI patterns', why: 'Movement and attack logic for enemy tanks in Super Battle City.' },
        { title: 'Precise collision detection', why: 'Bullets and obstacles resolve correctly.' },
        { title: 'Angle-based ball reflection', why: 'Breakout ball bounces by the angle of impact with the paddle.' },
      ],
      nodes: [
        { id: 'loop', label: 'Game Loop', detail: 'State, scoring, levels', x: 14, y: 50 },
        { id: 'ai', label: 'Enemy AI', detail: 'Movement and attacks', x: 48, y: 24 },
        { id: 'phys', label: 'Collision / Physics', detail: 'Bullets, obstacles, reflection', x: 48, y: 76 },
        { id: 'render', label: 'WinForms Render', detail: 'Draws each frame', x: 86, y: 50 },
      ],
      edges: [['loop', 'ai'], ['loop', 'phys'], ['ai', 'render'], ['phys', 'render']],
      outcome: 'Two playable games with scoring and level progression, debugged across physics edge cases.',
      metrics: [],
    },
  },
]

export const getProject = (slug?: string) => projects.find((p) => p.slug === slug)
