// The Projects section: one card per project file, over the loss landscape and its checkpoint rings.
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
      {/* Pointer hit areas the loss landscape places over each project's ring (world/stops/loss/RingTargets.tsx). */}
      <div className="ring-targets" aria-hidden="true">
        {projects.map((project) => (
          <button key={project.slug} type="button" tabIndex={-1} data-ring={project.slug} />
        ))}
      </div>
    </SectionShell>
  );
}
