export type HighlightIcon = 'tests' | 'shipped' | 'data'

export interface Highlight {
  icon: HighlightIcon
  title: string
  text: string
}

export type TimelineKind = 'work' | 'education' | 'certification'

export interface TimelineEntry {
  kind: TimelineKind
  title: string
  organization: string
  period: string
  location?: string
  summary?: string
  bullets?: string[]
  tags?: string[]
}

export const aboutParagraphs: string[] = [
  "I'm a Computer Science graduate from Lovely Professional University (B.Tech, 2026) who likes building software end to end, then putting it in front of real users.",
]

export const highlights: Highlight[] = [
  {
    icon: 'tests',
    title: 'Tested',
    text: '490+ automated tests in Tamasha, from multi-threaded race tests on PostgreSQL to accessibility checks.',
  },
  {
    icon: 'shipped',
    title: 'Shipped',
    text: 'Tamasha and Rohit Sweets are live on the web. OmniCharge starts with a single Docker Compose command.',
  },
  {
    icon: 'data',
    title: 'Data-minded',
    text: 'SQL aggregation queries power the sales, occupancy and revenue dashboards in Tamasha.',
  },
]

export const timeline: TimelineEntry[] = [
  {
    kind: 'work',
    title: 'Java Full-Stack Intern',
    organization: 'Capgemini Technology Services India Ltd.',
    period: 'Dec 2025 – Jul 2026',
    bullets: [
      'Built features for enterprise applications with Java and Spring Boot in an Agile/Scrum team, applying REST API design and microservices principles.',
      'Contributed to OmniCharge, a team microservices project with an API Gateway, Eureka service discovery and centralized configuration.',
      'Wrote JUnit 5 and Mockito unit tests to validate service logic and improve release reliability.',
    ],
    tags: ['Java', 'Spring Boot', 'Microservices', 'JUnit 5', 'Mockito', 'Agile'],
  },
  {
    kind: 'certification',
    title: 'Software Testing and Automation Specialization',
    organization: 'Coursera · University of Minnesota',
    period: '2026',
    summary: 'Specialization covering software testing and test automation.',
    tags: ['Software Testing', 'Test Automation'],
  },
  {
    kind: 'education',
    title: 'B.Tech, Computer Science & Engineering',
    organization: 'Lovely Professional University',
    location: 'Phagwara, Punjab',
    period: 'Aug 2022 – Aug 2026',
    summary: 'CGPA 7.3.',
  },
  {
    kind: 'certification',
    title: 'Data Structures & Algorithms in Java',
    organization: 'GeeksforGeeks',
    period: 'Jun 2024 – Aug 2024',
    summary: 'Certified course covering arrays, trees, graphs and dynamic programming in Java.',
    tags: ['Java', 'DSA'],
  },
]