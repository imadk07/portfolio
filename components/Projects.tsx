import { content } from '@/content/profile';
import { ProjectCard } from './ProjectCard';
import { SectionShell } from './SectionShell';

export function Projects() {
  return (
    <SectionShell id="projects" heading={content.sections.projects}>
      <div className="mt-8 max-w-[46rem] space-y-8">
        {content.projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </SectionShell>
  );
}
