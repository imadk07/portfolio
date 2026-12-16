// Profile copy: name, role, hook, About text, links and the interface labels. Projects and stack have their own files.
export type Link = { label: 'GitHub' | 'Email'; href: string; display: string };

type Content = {
  site: { title: string; description: string; titleSuffix: string };
  name: string;
  role: string;
  hook: string;
  scrollCue: string;
  /** `disciplines` marks the topic that carries the six discipline entries from content/disciplines.json. */
  about: readonly { title: string; paragraphs: readonly string[]; disciplines?: true }[];
  introduction: string;
  links: readonly Link[];
  openTo: string;
  sections: { about: string; projects: string; stack: string; contact: string };
  stops: Record<'input' | 'embedding' | 'loss' | 'tools' | 'output', string>;
  captions: { network: string; about: string; lossLandscape: string; stack: string; contact: string };
  footer: { built: string; sourceLabel: string; sourceHref: string };
  ui: {
    navLabel: string;
    inspect: string;
    close: string;
    stopsLabel: string;
    homeLabel: string;
    projectFields: { problem: string; approach: string; decision: string; result: string };
    projectGithub: string;
    caseStudy: string;
  };
};

export const content = {
  site: {
    title: 'Imad, applied ML and AI engineer',
    description:
      'Imad is an applied ML and AI engineer working across data, models, LLM systems and the software that runs them.',
    titleSuffix: ' | Imad',
  },
  name: 'Imad',
  role: 'Applied ML and AI engineer',
  hook: 'I build machine learning and AI systems that hold up once people depend on them.',
  scrollCue: 'Scroll to the work',
  introduction:
    'I work across the whole life of an ML system: framing the problem, getting the data right, building and evaluating models, and running them as dependable software.',
  about: [
    {
      title: 'Origins',
      paragraphs: [
        'I came to machine learning through software. I started by building small tools and working out why they broke, and that habit still shapes how I work.',
        'Machine learning added a harder question. Code can run exactly as written and still be wrong, so I treat every model as a claim that has to be tested.',
      ],
    },
    {
      title: 'Experience',
      disciplines: true,
      paragraphs: [
        'My work covers the full lifecycle: data pipelines, classical machine learning, deep learning, and LLM systems built on retrieval, tool use and agents. I take models from a notebook to a service, a pipeline or a product, and look after them once they’re live.',
        'I start with the problem and the cost of getting it wrong, then choose the simplest approach that will hold up. Sound data, honest evaluation and sensible monitoring usually matter more than another point of accuracy.',
      ],
    },
    {
      title: 'How I learn',
      paragraphs: [
        'I keep up with research by reproducing it. I build the smallest version of an idea, compare it with a simple baseline, and keep only what earns its place.',
        'I learn as much from what fails. When a result surprises me, I record what changed and what stayed fixed, and that record usually points to the next question worth asking.',
      ],
    },
    {
      title: 'Direction',
      paragraphs: [
        'I’m most interested in the space between research and production: which results survive real data, real users and changing conditions.',
        'I care about AI systems people can trust. That means measuring how a model behaves, knowing what it should explain, and recognising when a decision belongs with a person.',
      ],
    },
  ],
  links: [
    { label: 'GitHub', href: 'https://github.com/imadk07', display: 'github.com/imadk07' },
    { label: 'Email', href: 'mailto:0x3mad.ai@gmail.com', display: '0x3mad.ai@gmail.com' },
  ],
  openTo:
    'I’m open to applied ML and AI engineering roles and collaborations. If you’re building something people will depend on, I’d like to hear about it.',
  sections: { about: 'About', projects: 'Projects', stack: 'Stack', contact: 'Contact' },
  // The five stops of the world, in camera order. Shown in the Stops list and used as hotspot names.
  stops: {
    input: 'Home',
    embedding: 'About',
    loss: 'Projects',
    tools: 'Stack',
    output: 'Contact',
  },
  // Text alternatives for the 3D, rendered visually hidden inside the matching section.
  captions: {
    network: 'The layers light up in sequence as you enter the portfolio.',
    about: 'Four sculptures, one for each part of my background. Choosing one opens that section.',
    lossLandscape: 'Scroll to follow the ball downhill. Each ring marks a project.',
    stack: 'The tools I use across data, modelling and software engineering.',
    contact: 'A chess king stands at the end of the signal, with a line reaching out to each way to get in touch.',
  },
  footer: {
    built: 'Built with Next.js and Three.js.',
    sourceLabel: 'Source on GitHub',
    sourceHref: 'https://github.com/imadk07/portfolio',
  },
  ui: {
    navLabel: 'Site links',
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
    caseStudy: 'Read case study',
  },
} satisfies Content;
