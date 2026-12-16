// The credits page: the attribution for the Geass emblem, with links to its source and licence. Static.
import type { Metadata } from 'next';
import { content as copy } from '@/content/profile';
import { credits } from '@/content/credits';

export const metadata: Metadata = { title: `${credits.title}${copy.site.titleSuffix}` };

const label = 'font-sans text-small text-text-secondary';
const link =
  'inline-flex min-h-11 items-center font-sans text-small text-link underline underline-offset-4 hover:text-text';

export default function CreditsPage() {
  const work = credits.work;
  return (
    <main className="mx-auto max-w-[46rem] px-(--gutter) py-(--section-pad)">
      <a href="/" className={link}>
        {credits.back}
      </a>
      <h1 className="mt-4 font-serif text-h2 text-text">{credits.title}</h1>
      <p className="mt-4 text-body text-text-secondary">{credits.intro}</p>
      <dl className="mt-8 space-y-5">
        <div>
          <dt className={label}>{work.label}</dt>
          <dd className="text-body text-text">{work.title}</dd>
        </div>
        <div>
          <dt className={label}>{work.authorLabel}</dt>
          <dd className="text-body text-text">{work.author}</dd>
        </div>
        <div>
          <dt className={label}>{work.sourceLabel}</dt>
          <dd>
            <a href={work.sourceHref} className={link}>
              {work.sourceText}
            </a>
          </dd>
        </div>
        <div>
          <dt className={label}>{work.licenceLabel}</dt>
          <dd>
            <a href={work.licenceHref} className={link}>
              {work.licenceText}
            </a>
          </dd>
        </div>
      </dl>
      <p className="mt-8 text-body text-text">{credits.changes}</p>
    </main>
  );
}
