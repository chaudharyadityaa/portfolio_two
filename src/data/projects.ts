export type ProjectCover =
  | { type: 'image'; src: string; alt: string }
  | { type: 'art' }

export interface Project {
  slug: string
  name: string
  tagline: string
  description: string
  period: string
  status: string
  frameLabel: string
  highlights: string[]
  stack: string[]
  cover: ProjectCover
  liveUrl?: string
  repoUrl?: string
}

export const projects: Project[] = [
  {
    slug: 'omnicharge',
    name: 'OmniCharge',
    tagline: 'Mobile recharge and utility payments',
    description:
      'A team-built microservices platform for mobile recharge and utility payments that starts with a single Docker Compose command.',
    period: 'Dec 2025 – Apr 2026',
    status: 'Team project',
    frameLabel: 'docker compose up --build',
    highlights: [
      'Independent Spring Boot services for authentication, user management, recharge processing, payments, notifications and operator plans.',
      'API Gateway, Eureka service discovery and Spring Cloud Config Server for routing and centralized configuration.',
      'PostgreSQL database-per-service isolation, containerized with Docker Compose, with SonarQube code-quality analysis.',
    ],
    stack: [
      'Spring Boot',
      'Microservices',
      'API Gateway',
      'Eureka',
      'Spring Cloud Config',
      'Docker Compose',
      'PostgreSQL',
      'SonarQube',
    ],
    cover: { type: 'art' },
  },
  {
    slug: 'tamasha',
    name: 'Tamasha',
    tagline: 'Event discovery and ticket booking platform',
    description:
      'A full-stack booking platform for Customers, Organizers and Admins, deployed on Cloudflare Pages, Render and Neon.',
    period: 'Oct 2026 – Nov 2026',
    status: 'Live',
    frameLabel: 'tamasha-ek5.pages.dev',
    highlights: [
      'Concurrency-safe seat booking using pessimistic locking, atomic updates and PostgreSQL partial unique indexes, so seats are never double-booked.',
      'Idempotency-Key support, 15-minute seat holds that expire automatically, and QR-code tickets with one-time check-in.',
      '490+ automated tests, including multi-threaded race tests on Testcontainers PostgreSQL and axe-core accessibility checks.',
    ],
    stack: [
      'Java 21',
      'Spring Boot',
      'Spring Security (JWT)',
      'PostgreSQL',
      'Flyway',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Docker',
      'Testcontainers',
    ],
    cover: {
      type: 'image',
      src: '/projects/tamasha.png',
      alt: 'Screenshot of the Tamasha event booking website',
    },
    liveUrl: 'https://tamasha-ek5.pages.dev',
    repoUrl: 'https://github.com/chaudharyadityaa/tamasha',
  },
  {
    slug: 'rohit-sweets',
    name: 'Rohit Sweets',
    tagline: 'Live online ordering for a local sweet shop',
    description:
      'A full-stack ordering system built for a sweet shop in Baraut, with a JWT-secured admin panel for the owner.',
    period: 'Sep 2026 – Oct 2026',
    status: 'Live',
    frameLabel: 'rohit-sweets.netlify.app',
    highlights: [
      'Server-side price calculation so client totals are never trusted, sequential order numbers from a database sequence, and distance-based delivery charges.',
      'WhatsApp click-to-chat order handoff, plus an admin panel with a sales dashboard, product management and an order status workflow.',
      'Hardened with Bucket4j rate limiting, restricted CORS, security headers and JUnit tests.',
    ],
    stack: [
      'Java 21',
      'Spring Boot',
      'JWT',
      'PostgreSQL',
      'Flyway',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Bucket4j',
      'Netlify',
      'Railway',
      'Neon',
    ],
    cover: {
      type: 'image',
      src: '/projects/rohit-sweets.png',
      alt: 'Screenshot of the Rohit Sweets online ordering website',
    },
    liveUrl: 'https://rohit-sweets.netlify.app',
    repoUrl: 'https://github.com/chaudharyadityaa/rohit-sweets',
  },
]
