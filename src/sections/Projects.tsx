import ProjectCard from '../components/ProjectCard.tsx'
import Reveal from '../components/Reveal.tsx'
import SectionHeading from '../components/SectionHeading.tsx'
import { projects } from '../data/projects.ts'

// OmniCharge (a team project) is shown last, after the two projects I built and deployed myself.
const orderedProjects = [
  ...projects.filter((project) => project.slug !== 'omnicharge'),
  ...projects.filter((project) => project.slug === 'omnicharge'),
]

export default function Projects() {
  return (
    <section id="projects" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <SectionHeading
            index="04"
            eyebrow="Projects"
            title="Things I've built and shipped."
            description="Featured full-stack and microservices systems. Live demos run on free hosting, so the first load can take a moment."
          />
        </Reveal>

        <div className="mt-14 space-y-12 lg:space-y-16">
          {orderedProjects.map((project, index) => (
            <ProjectCard
              key={project.slug}
              project={project}
              index={index}
              flip={index % 2 === 1}
            />
          ))}
        </div>
      </div>
    </section>
  )
}