export type SkillIcon =
  | 'languages'
  | 'backend'
  | 'frontend'
  | 'data'
  | 'architecture'
  | 'devops'

export interface SkillGroup {
  icon: SkillIcon
  title: string
  subtitle: string
  items: string[]
}

export const skillGroups: SkillGroup[] = [
  {
    icon: 'languages',
    title: 'Programming Languages',
    subtitle: 'Core languages for backend services, web UIs and data querying',
    items: ['Java 21', 'JavaScript (ES6+)', 'TypeScript', 'SQL', 'HTML5', 'CSS3'],
  },
  {
    icon: 'backend',
    title: 'Backend Engineering',
    subtitle: 'Production APIs, persistence, authentication and rate limiting',
    items: [
      'Spring Boot',
      'Spring MVC',
      'Spring Data JPA',
      'Hibernate',
      'REST API Design',
      'OpenAPI / Swagger',
      'Spring Security',
      'JWT Authentication',
      'Role-Based Access Control',
      'BCrypt',
      'Rate Limiting (Bucket4j)',
      'Node.js',
      'Express',
      'JDBC',
    ],
  },
  {
    icon: 'frontend',
    title: 'Frontend Engineering',
    subtitle: 'Accessible, responsive interfaces and interactive motion',
    items: [
      'React',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'React Router',
      'Axios',
      'GSAP',
      'Three.js',
      'Accessibility (WCAG, ARIA)',
      'React Native',
    ],
  },
  {
    icon: 'data',
    title: 'Databases & Data',
    subtitle: 'Relational schema design, migrations, indexing and SQL analytics',
    items: [
      'PostgreSQL',
      'MySQL',
      'MongoDB',
      'SQL Aggregations',
      'Database Design',
      'Indexing',
      'Transactions',
      'Flyway Migrations',
    ],
  },
  {
    icon: 'architecture',
    title: 'Core CS & Architecture',
    subtitle: 'Distributed systems, concurrency correctness and fundamentals',
    items: [
      'Data Structures & Algorithms',
      'Object-Oriented Programming',
      'Microservices',
      'API Gateway',
      'Eureka Service Discovery',
      'Spring Cloud Config',
      'Apache Kafka',
      'Redis',
      'Caching',
      'Idempotent APIs',
      'Concurrency Control',
    ],
  },
  {
    icon: 'devops',
    title: 'DevOps, Testing & Tools',
    subtitle: 'Containerization, automated test suites, security & shipping',
    items: [
      'Docker',
      'Docker Compose',
      'GitHub Actions',
      'SonarQube',
      'AWS',
      'Render',
      'Neon',
      'Cloudflare Pages',
      'Netlify',
      'Vercel',
      'Railway',
      'JUnit 5',
      'Mockito',
      'Spring MockMvc',
      'Testcontainers',
      'Vitest',
      'React Testing Library',
      'axe-core',
      'Integration Testing',
      'CORS',
      'Security Headers',
      'Git',
      'GitHub',
      'Maven',
      'Postman',
      'Agile / Scrum',
    ],
  },
]
