import { content } from '@/content/profile';
import { getProjects } from '@/lib/content/projects';
import { SectionShell, textSideOf } from './SectionShell';
import { ProjectCard } from './ProjectCard';

export async function Projects() {
  const projects = await getProjects();
  return (
    <SectionShell
      id="projects"
      side={textSideOf('projects')}
      heading={content.sections.projects}
      caption={content.captions.lossLandscape}
    >
      {projects.map((project, i) => (
        <ProjectCard key={project.slug} project={project} index={i} count={projects.length} />
      ))}
    </SectionShell>
  );
}
