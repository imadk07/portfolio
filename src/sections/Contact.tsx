import { content } from '../content';

export function Contact() {
  return (
    <section id="contact" className="bg-bg-deep/70 pt-(--section-pad)">
      <div className="mx-auto max-w-[76rem] px-(--gutter)">
        <h2 className="font-serif text-h2 text-text">{content.sections.contact}</h2>
        <p className="mt-8 max-w-[60ch] text-body text-text">{content.openTo}</p>
        <ul className="mt-8 space-y-2">
          {content.links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className="group inline-flex min-h-11 flex-col py-1 text-link transition-colors duration-(--dur-fast) hover:text-text"
              >
                <span className="font-serif text-h3">{link.label}</span>
                <span className="font-sans text-small text-text-muted">{link.display}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <footer className="mx-auto mt-16 flex max-w-[76rem] flex-wrap items-center justify-between gap-4 px-(--gutter) py-8 font-sans text-small text-text-muted">
        <p>{content.footer.built}</p>
        <a
          href={content.footer.sourceHref}
          className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-text"
        >
          {content.footer.sourceLabel}
        </a>
      </footer>
    </section>
  );
}
