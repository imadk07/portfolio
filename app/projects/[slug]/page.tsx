// One page per project, built from its MDX file: the case study fields, the link out and the write-up.
import type { Metadata } from 'next';
import { content as copy } from '@/content/profile';
import { getProject, getProjects } from '@/lib/content/projects';
import { CaseStudy } from '@/components/CaseStudy';

export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getProjects()).map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { project } = await getProject((await params).slug);
  return { title: `${project.title}${copy.site.titleSuffix}`, description: project.summary };
}

export default async function ProjectPage({ params }: Props) {
  const { project, content } = await getProject((await params).slug);
  return (
    <main className="mx-auto max-w-[46rem] px-(--gutter) py-(--section-pad)">
      <a
        href="/#projects"
        className="inline-flex min-h-11 items-center font-sans text-small text-link underline underline-offset-4 hover:text-text"
      >
        {copy.sections.projects}
      </a>
      <CaseStudy project={project} body={content} heading="h1" />
    </main>
  );
}
