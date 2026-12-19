// One page per project, built from its MDX file: the case study fields, the link out and the write-up.
import type { Metadata } from 'next';
import { content as copy } from '@/content/profile';
import { credits } from '@/content/credits';
import { getProject, getProjects } from '@/lib/content/projects';

export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getProjects()).map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { project } = await getProject((await params).slug);
  return { title: `${project.title}${copy.site.titleSuffix}`, description: project.summary };
}

const label = 'font-sans text-small text-text-secondary';

export default async function ProjectPage({ params }: Props) {
  const { project, content } = await getProject((await params).slug);
  const fields = copy.ui.projectFields;
  return (
    <main className="mx-auto max-w-[46rem] px-(--gutter) py-(--section-pad)">
      <a
        href="/#projects"
        className="inline-flex min-h-11 items-center font-sans text-small text-link underline underline-offset-4 hover:text-text"
      >
        {copy.sections.projects}
      </a>
      <h1 className="mt-4 font-serif text-h2 text-text">{project.title}</h1>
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
      {project.body ? <div className="mt-8 space-y-4 text-body text-text">{content}</div> : null}
      <a
        href="/credits"
        className="mt-12 inline-flex min-h-11 items-center font-sans text-small text-link underline underline-offset-4 hover:text-text"
      >
        {credits.linkLabel}
      </a>
    </main>
  );
}
