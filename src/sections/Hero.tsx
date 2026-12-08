import { content } from '../content';

// The scrim keeps text above 4.5:1 over the canvas (DESIGN 3.1): flat on phones where the text
// spans the width, fading out to the right on wider screens where the text sits in the left column.
export function Hero() {
  return (
    <section id="hero" className="max-md:bg-bg/70 md:bg-linear-to-r md:from-bg/70 md:to-transparent">
      <div className="mx-auto flex min-h-svh max-w-[76rem] flex-col justify-center px-(--gutter) py-(--section-pad)">
        <h1 className="font-serif text-hero text-text">{content.name}</h1>
        <p className="mt-6 font-sans text-lead text-text-secondary">{content.role}</p>
        <p className="mt-6 max-w-[30ch] text-lead text-text">{content.hook}</p>
        <a
          href="#about"
          className="mt-12 inline-flex min-h-11 items-center self-start font-sans text-small text-link underline underline-offset-4 transition-colors duration-(--dur-fast) hover:text-text"
        >
          {content.scrollCue}
        </a>
      </div>
    </section>
  );
}
