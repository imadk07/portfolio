// The case study panels the world opens over the scene (world/ProjectPanel.tsx): one closed dialog per project, its
// write-up rendered at build time so the static export needs no fetch. Without the world they never open.
import { content as copy } from '@/content/profile';
import { getProject, getProjects } from '@/lib/content/projects';
import { CaseStudy } from './CaseStudy';

export async function ProjectPanels() {
  const loaded = await Promise.all((await getProjects()).map((project) => getProject(project.slug)));
  return loaded.map(({ project, content }) => (
    <dialog
      key={project.slug}
      className="project-panel"
      data-panel={project.slug}
      aria-modal="true"
      aria-labelledby={'panel-' + project.slug}
    >
      <div className="px-(--gutter) pb-(--section-pad)">
        <div className="sticky top-0 bg-bg-deep pt-6 pb-2">
          <button
            type="button"
            data-panel-close
            className="inline-flex min-h-11 cursor-pointer items-center font-sans text-small text-link underline underline-offset-4 hover:text-text"
          >
            {copy.ui.close}
          </button>
        </div>
        <CaseStudy project={project} body={content} heading="h2" headingId={'panel-' + project.slug} />
      </div>
    </dialog>
  ));
}
