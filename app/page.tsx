// The home page: the text sections, rendered to HTML at build time, with the 3D stage mounted behind them.
import { StageGate } from '@/world/StageGate';
import { StopsNav } from '@/components/StopsNav';
import { LinkBar } from '@/components/LinkBar';
import { Hero } from '@/components/Hero';
import { About } from '@/components/About';
import { Projects } from '@/components/Projects';
import { Stack } from '@/components/Stack';
import { Contact } from '@/components/Contact';
import { Travel } from '@/components/Travel';

export default function HomePage() {
  return (
    <>
      <div id="markers" className="fixed inset-0 z-20 pointer-events-none overflow-hidden" />
      <StageGate />
      <LinkBar />
      <StopsNav />
      <main>
        <Hero />
        <Travel index={0} />
        <About />
        <Travel index={1} />
        <Projects />
        <Travel index={3} />
        <Stack />
        <Travel index={4} />
        <Contact />
      </main>
    </>
  );
}
