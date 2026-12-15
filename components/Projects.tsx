// The Projects section: one card per project file, in order. The first card sits at the projects stop;
// a travel spacer follows, then the rest sit at the loss landscape stop.
import { content } from '@/content/profile';
import { getProjects } from '@/lib/content/projects';
import { ProjectCard } from './ProjectCard';
import { SectionShell, textSideOf } from './SectionShell';
import { Travel } from './Travel';

const TRAVEL_INDEX = 2; // the travel between the projects stop and the loss stop

export async function Projects() {
  const [first, ...rest] = await getProjects();
  return (
    <>
      <SectionShell id="projects" side={textSideOf('projects')} heading={content.sections.projects} splitBelow>
        <div className="mt-8 space-y-8">{first ? <ProjectCard project={first} /> : null}</div>
      </SectionShell>
      <Travel index={TRAVEL_INDEX} />
      <SectionShell id="loss-landscape" side={textSideOf('loss-landscape')}>
        <div className="space-y-8 pt-8">
          {rest.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </SectionShell>
    </>
  );
}
