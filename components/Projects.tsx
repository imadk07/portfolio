// The Projects section: one card per project file, in order.
import { content } from '@/content/profile';
import { getProjects } from '@/lib/content/projects';
import { ProjectCard } from './ProjectCard';
import { SectionShell } from './SectionShell';

export async function Projects() {
  const projects = await getProjects();
  return (
    <SectionShell id="projects" heading={content.sections.projects}>
      <div className="mt-8 max-w-[46rem] space-y-8">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </SectionShell>
  );
}
