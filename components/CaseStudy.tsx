// A project's case study: its title, summary, fields, link out and MDX write-up. Shared by the project page and the
// panel the home page opens over the world (components/ProjectPanels.tsx).
import type { ReactElement } from 'react';
import { content as copy } from '@/content/profile';
import type { Project } from '@/lib/content/projects';

type Props = {
  project: Project;
  /** The compiled MDX body (lib/content/projects.ts `getProject`). */
  body: ReactElement;
  /** h1 on the project's own page; h2 inside the home page's panel. */
  heading: 'h1' | 'h2';
  /** The heading's id, for a panel that is labelled by it. */
  headingId?: string;
};

const label = 'font-sans text-small text-text-secondary';

export function CaseStudy({ project, body, heading: Heading, headingId }: Props) {
  const fields = copy.ui.projectFields;
  return (
    <>
      <Heading id={headingId} className="mt-4 font-serif text-h2 text-text">
        {project.title}
      </Heading>
      <p className="mt-4 text-body text-text-secondary">{project.summary}</p>
      <dl className="mt-8 space-y-5">
        <div>
          <dt className={label}>{fields.problem}</dt>
          <dd className="text-body text-text">{project.problem}</dd>
        </div>
        <div>
          <dt className={label}>{fields.approach}</dt>
          <dd className="text-body text-text">{project.approach}</dd>
        </div>
        <div>
          <dt className={label}>{fields.decision}</dt>
          <dd className="border-l-2 border-signal pl-4 text-body text-text">
            <p>{project.decision}</p>
            <p className="mt-2 text-text-secondary">{project.decisionWhy}</p>
          </dd>
        </div>
        {project.result ? (
          <div>
            <dt className={label}>{fields.result}</dt>
            <dd className="text-body text-text">{project.result}</dd>
          </div>
        ) : null}
      </dl>
      {project.github ? (
        <a
          href={project.github}
          className="mt-6 inline-flex min-h-11 items-center font-sans text-small text-link underline underline-offset-4 hover:text-text"
        >
          {copy.ui.projectGithub}
        </a>
      ) : null}
      {project.body ? <div className="mt-8 space-y-4 text-body text-text">{body}</div> : null}
    </>
  );
}
