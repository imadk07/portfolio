import { content } from '../content';
import { ProjectCard } from './ProjectCard';

export function Projects() {
  return (
    <section id="projects" className="bg-bg/70 py-(--section-pad)">
      <div className="mx-auto max-w-[76rem] px-(--gutter)">
        <h2 className="font-serif text-h2 text-text">{content.sections.projects}</h2>
        <div className="mt-8 max-w-[46rem] space-y-8">
          {content.projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
