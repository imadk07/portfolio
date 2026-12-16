// One project card; with the world on, its case study link opens the panel instead (world/ProjectPanel.tsx).
import { content } from '@/content/profile';
import type { Project } from '@/lib/content/projects';

export function ProjectCard({ project, index, count }: { project: Project; index: number; count: number }) {
  return (
    <article className="project-entry" id={project.slug}>
      <div>
        <div className="flex items-center gap-4 font-mono text-small text-text-secondary">
          <span className="text-link">{String(index + 1).padStart(2, '0')}</span>
          <span className="h-px w-16 bg-line" />
          {String(count).padStart(2, '0')}
        </div>
        <h3 className="mt-5 font-serif text-h2 text-text">{project.title}</h3>
        <p className="mt-4 text-lead text-text">{project.summary}</p>
        <p className="mt-5 text-small text-text-secondary">{project.tags.join('  /  ')}</p>
        <a
          className="mt-5 inline-flex min-h-11 items-center text-link underline underline-offset-4"
          href={'/projects/' + project.slug + '/'}
          data-project={project.slug}
        >
          {content.ui.caseStudy}
          <span className="sr-only"> {project.title}</span>
        </a>
      </div>
    </article>
  );
}
