import { content } from '../content';

export function About() {
  return (
    <section id="about" className="bg-bg/70 py-(--section-pad)">
      <div className="mx-auto max-w-[76rem] px-(--gutter)">
        <h2 className="font-serif text-h2 text-text">{content.sections.about}</h2>
        <div className="mt-8 max-w-[60ch] space-y-4 text-body text-text">
          {content.about.map((sentence) => (
            <p key={sentence}>{sentence}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
