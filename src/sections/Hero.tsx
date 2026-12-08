import { content } from '../content';

export function Hero() {
  return (
    <section
      id="hero"
      className="mx-auto flex min-h-svh max-w-[76rem] flex-col justify-center px-(--gutter) py-(--section-pad)"
    >
      <h1 className="font-serif text-hero text-text">{content.name}</h1>
      <p className="mt-6 font-sans text-lead text-text-secondary">{content.role}</p>
      <p className="mt-6 max-w-[30ch] text-lead text-text">{content.hook}</p>
      <a
        href="#about"
        className="mt-12 inline-flex min-h-11 items-center self-start font-sans text-small text-link underline underline-offset-4 transition-colors duration-(--dur-fast) hover:text-text"
      >
        {content.scrollCue}
      </a>
    </section>
  );
}
