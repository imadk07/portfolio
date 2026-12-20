// The Contact section: the open-to line and the contact links from content/profile.ts.
import { content } from '@/content/profile';
import { credits } from '@/content/credits';
import { SectionShell, textSideOf } from './SectionShell';

export function Contact() {
  return (
    <SectionShell
      id="contact"
      side={textSideOf('contact')}
      tone="deep"
      heading={content.sections.contact}
      caption={content.captions.contact}
      footer={
        <footer className="mx-auto mt-16 flex max-w-[76rem] flex-wrap items-center justify-between gap-4 px-(--gutter) py-8 font-sans text-small text-text-muted">
          <p>{content.footer.built}</p>
          <a
            href={content.footer.sourceHref}
            className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-text"
          >
            {content.footer.sourceLabel}
          </a>
          <a
            href="/credits"
            className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-text"
          >
            {credits.linkLabel}
          </a>
        </footer>
      }
    >
      <p className="mt-8 max-w-[60ch] text-body text-text">{content.openTo}</p>
      <ul className="mt-8 space-y-2">
        {content.links.map((link) => (
          <li key={link.label}>
            <a
              data-channel={link.label}
              href={link.href}
              className="group inline-flex min-h-11 flex-col py-1 text-link transition-colors duration-(--dur-fast) hover:text-text"
            >
              <span className="font-serif text-h3">{link.label}</span>
              <span className="font-sans text-small text-text-muted">{link.display}</span>
            </a>
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
