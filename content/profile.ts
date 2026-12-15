// Profile copy: name, role, hook, About text, links and the interface labels. Projects and stack have their own files.
export type Link = { label: 'GitHub' | 'Email'; href: string; display: string };

type Content = {
  site: { title: string; description: string; titleSuffix: string };
  name: string;
  role: string;
  hook: string;
  scrollCue: string;
  about: readonly string[];
  links: readonly Link[];
  openTo: string;
  sections: { about: string; projects: string; stack: string; contact: string };
  stops: Record<'input' | 'embedding' | 'traces' | 'loss' | 'tools' | 'output', string>;
  captions: { network: string; lossLandscape: string; stack: string };
  footer: { built: string; sourceLabel: string; sourceHref: string };
  ui: {
    navLabel: string;
    pulse: string;
    inspect: string;
    close: string;
    stopsLabel: string;
    homeLabel: string;
    projectFields: { problem: string; approach: string; decision: string; result: string };
    projectGithub: string;
  };
};

export const content = {
  site: {
    title: 'Imad, applied ML and AI engineer',
    description: 'Imad builds AI agents, evaluation harnesses and ML models, and wires them into real systems.',
    titleSuffix: ' | Imad',
  },
  name: 'Imad',
  role: 'Applied ML and AI engineer',
  hook: 'I build AI agents, evaluation harnesses and ML models, and wire them into real systems so they hold up in production.',
  scrollCue: 'Scroll to the work',
  about: [
    "I'm 19, based in the UK, and self-taught.",
    'I work as an apprentice engineer, building AI and automation on enterprise systems, from agents and tool calling to the plumbing that connects models to the software people already use.',
    'I learn by shipping and by writing down why things broke.',
    "I'm aiming at applied ML in production: models that are measured, monitored and trusted.",
  ],
  links: [
    { label: 'GitHub', href: 'https://github.com/imadk07', display: 'github.com/imadk07' },
    { label: 'Email', href: 'mailto:0x3mad.ai@gmail.com', display: '0x3mad.ai@gmail.com' },
  ],
  openTo:
    'Open to applied ML and AI engineering roles: working out what a business actually needs, then building the agents, integrations and models that deliver it, and evals that prove they do.',
  sections: { about: 'About', projects: 'Projects', stack: 'Stack', contact: 'Contact' },
  // The six stops of the world, in camera order. Shown in the Stops list and used as hotspot names.
  stops: {
    input: 'Input',
    embedding: 'Embedding space',
    traces: 'Agent trace graph',
    loss: 'Loss landscape',
    tools: 'Tool constellation',
    output: 'Output',
  },
  // Out of date under D29 (no ML runs in the browser). These are not rendered anywhere today,
  // must not be shown or shipped as they are, and will be replaced by each stop's branch with
  // plain descriptive copy for Imad to approve.
  captions: {
    network:
      'A small neural network trained to tell two shapes apart. Your pointer is its input: watch each layer light up as it decides.',
    lossLandscape:
      'Training is walking downhill on the error. Drop a ball, then raise the learning rate to see it overshoot.',
    stack: "Each tool links to the ones it's used with most. Drag one and let go.",
  },
  footer: {
    built: 'Built with Next.js and Three.js.',
    sourceLabel: 'Source on GitHub',
    sourceHref: 'https://github.com/imadk07/portfolio',
  },
  ui: {
    navLabel: 'Site links',
    pulse: 'Pulse the neural network',
    inspect: 'Explore',
    close: 'Close',
    stopsLabel: 'Stops',
    homeLabel: 'Back to the top',
    projectFields: {
      problem: 'Problem',
      approach: 'Approach',
      decision: 'Key decision',
      result: 'Result',
    },
    projectGithub: 'Project on GitHub',
  },
} satisfies Content;
