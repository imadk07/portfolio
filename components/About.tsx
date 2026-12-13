// The About section: the short bio from content/profile.ts.
import { content } from '@/content/profile';
import { SectionShell, textSideOf } from './SectionShell';

export function About() {
  return (
    <SectionShell id="about" side={textSideOf('about')} heading={content.sections.about}>
      <div className="mt-8 max-w-[60ch] space-y-4 text-body text-text">
        {content.about.map((sentence) => (
          <p key={sentence}>{sentence}</p>
        ))}
      </div>
    </SectionShell>
  );
}
