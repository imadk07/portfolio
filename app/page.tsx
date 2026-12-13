// The home page: the text sections, rendered to HTML at build time, with the 3D stage mounted behind them.
import { StageGate } from '@/world/StageGate';
import { LinkBar } from '@/components/LinkBar';
import { Hero } from '@/components/Hero';
import { About } from '@/components/About';
import { Projects } from '@/components/Projects';
import { Stack } from '@/components/Stack';
import { Contact } from '@/components/Contact';

export default function HomePage() {
  return (
    <>
      <StageGate />
      <LinkBar />
      <main>
        <Hero />
        <About />
        <Projects />
        <Stack />
        <Contact />
      </main>
    </>
  );
}
