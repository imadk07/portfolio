// One project as a card: problem, approach, key decision, result, tags and the GitHub link.
import { useId } from 'react';
import { content } from '@/content/profile';
import type { Project } from '@/lib/content/projects';

const fields = content.ui.projectFields;

export function ProjectCard({ project }: { project: Project }) {
  const titleId = useId();
  return (
    <article aria-labelledby={titleId} className="rounded-(--radius-card) border border-line bg-surface p-6 md:p-8">
      <header>
        <h3 id={titleId} className="font-serif text-h3 text-text">
          {project.title}
        </h3>
      </header>
      <dl className="mt-6 space-y-5 md:grid md:grid-cols-[9rem_1fr] md:gap-x-6 md:gap-y-5 md:space-y-0">
        <dt className="font-sans text-small text-text-secondary">{fields.problem}</dt>
        <dd className="text-body text-text">{project.problem}</dd>
        <dt className="font-sans text-small text-text-secondary">{fields.approach}</dt>
        <dd className="text-body text-text">{project.approach}</dd>
        <dt className="font-sans text-small text-text-secondary">{fields.decision}</dt>
        <dd className="border-l-2 border-signal pl-4 text-body text-text">
          <p>{project.decision}</p>
          <p className="mt-2 text-text-secondary">{project.decisionWhy}</p>
        </dd>
        {project.result ? (
          <>
            <dt className="font-sans text-small text-text-secondary">{fields.result}</dt>
            <dd className="text-body text-text">{project.result}</dd>
          </>
        ) : null}
      </dl>
      <ul className="mt-6 flex flex-wrap gap-2 font-sans text-small">
        {project.tags.map((tag) => (
          <li key={tag} className="rounded-full border border-line px-3 py-1 text-text-secondary">
            {tag}
          </li>
        ))}
      </ul>
      {project.github ? (
        <a
          href={project.github}
          className="mt-6 inline-flex min-h-11 items-center font-sans text-small text-link underline underline-offset-4 transition-colors duration-(--dur-fast) hover:text-text"
        >
          {content.ui.projectGithub} <span className="sr-only">{project.title}</span>
        </a>
      ) : null}
    </article>
  );
}
