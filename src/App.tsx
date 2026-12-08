import { StageGate } from './scenes/StageGate';
import { LinkBar } from './sections/LinkBar';
import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { Projects } from './sections/Projects';
import { Stack } from './sections/Stack';
import { Contact } from './sections/Contact';

export function App() {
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
