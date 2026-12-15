// The About section: the short bio from content/profile.ts.
import { content } from '@/content/profile';
import { SectionShell, textSideOf } from './SectionShell';

export function About() {
  return (
    <SectionShell id="about" side={textSideOf('about')} heading={content.sections.about}>
      <div className="mt-8 max-w-[60ch] space-y-4 text-body text-text">
        <p className="about-intro">{content.introduction}</p>
        <div className="about-topics">
          {content.about.map(({ title, paragraphs }) => (
            <details name="about-topic" key={title}>
              <summary>{title}</summary>
              {paragraphs.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </details>
          ))}
        </div>
        <div className="cluster-targets">
          {content.about.map(({ title }) => (
            <button key={title} type="button" tabIndex={-1} aria-hidden="true">
              <span>{title}</span>
            </button>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
