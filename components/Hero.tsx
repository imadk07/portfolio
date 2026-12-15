import { StopStill } from './StopStill';
// The Hero section: name, role and hook, over a scrim so the text stays readable on the canvas.
import { content } from '@/content/profile';

// The scrim keeps text above 4.5:1 over the canvas (DESIGN 3.1). On phones the hero core sits in a
// top band (DESIGN 4.2: portrait first, then the name), so the scrim is clear over that band, reaches
// 70% at 14rem, 1rem above the name at 15rem, and holds 70% below. On wider screens the text sits in
// the left column and the scrim fades out to the right, where the hero core is.
export function Hero() {
  return (
    <section
      id="hero"
      className="max-md:bg-linear-to-b max-md:from-transparent max-md:from-[35svh] max-md:to-bg/70 max-md:to-[40svh] md:bg-linear-to-r md:from-bg/70 md:to-transparent"
    >
      <StopStill anchor="hero" />
      <div className="mx-auto flex min-h-svh max-w-[76rem] flex-col justify-center px-(--gutter) py-(--section-pad) max-md:justify-start max-md:pt-[max(15rem,42svh)]">
        <button className="pulse-network" type="button" aria-label={content.ui.pulse} title={content.ui.pulse} />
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
