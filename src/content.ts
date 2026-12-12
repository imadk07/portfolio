export const stack = [
  {
    group: 'ML and data',
    items: ['Python', 'pandas', 'NumPy', 'scikit-learn', 'Jupyter notebooks', 'ChromaDB'],
  },
  { group: 'Deep learning', items: ['PyTorch'] },
  {
    group: 'AI engineering and agents',
    items: [
      'LLM tool calling',
      'AI agents',
      'evaluation harnesses',
      'retrieval (RAG)',
      'local models',
      'OpenTelemetry',
    ],
  },
  {
    group: 'Web and backend',
    items: ['JavaScript', 'TypeScript', 'Node.js', 'Express', 'React', 'Next.js', 'FastAPI'],
  },
  {
    group: 'Cloud and delivery',
    items: ['Docker', 'AWS (S3, CloudFront)', 'GitHub Actions', 'Git'],
  },
] as const;

export type StackItem = (typeof stack)[number]['items'][number];
export type Decision = { choice: string; reason: string };
export type Project = {
  id: 'pr0' | 'pr1' | 'pr2';
  title: string;
  status: string;
  problem: string;
  approach: string;
  decision: Decision;
  result: string;
  tags: readonly StackItem[];
  github: string;
};
export type Link = { label: 'GitHub' | 'Email'; href: string; display: string };

type Content = {
  name: string;
  role: string;
  hook: string;
  scrollCue: string;
  about: readonly string[];
  projects: readonly Project[];
  stack: typeof stack;
  links: readonly Link[];
  openTo: string;
  sections: { about: string; projects: string; stack: string; contact: string };
  captions: { a1: string; a3: string; a4: string; a11: string; a5: string };
  footer: { built: string; sourceLabel: string; sourceHref: string };
  ui: {
    navLabel: string;
    homeLabel: string;
    projectFields: { problem: string; approach: string; decision: string; result: string };
    projectGithub: string;
  };
};

export const content = {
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
  projects: [
    {
      id: 'pr0',
      title: 'Antumbra: code coverage for AI agents',
      status: 'Pre-alpha, open source',
      problem:
        'Eval suites test what someone imagined. Production agents retry, time out and fall back in ways nobody wrote a test for, so green evals still ship failures.',
      approach:
        'Antumbra reads the OpenTelemetry traces a team already has, reduces each run to its sequence of tool calls, and reports what share of production traffic follows paths no eval takes, with the biggest gaps ranked. It runs locally or as a GitHub Action and can fail a build when coverage drops.',
      decision: {
        choice:
          'Report coverage with a 95% confidence interval and an estimate of paths not seen yet, never a bare percentage.',
        reason:
          '30 covered runs out of 30 is roughly 89 to 100%, not 100%. A coverage tool that overclaims stops being trusted.',
      },
      result:
        'Two validation studies so far, with honest, mixed results: after a model swap, uncovered paths held most failures, but in the first study low coverage did not predict them. It analyses 100,000 runs in about 5 seconds with no LLM in the loop.',
      tags: ['Python', 'OpenTelemetry', 'AI agents', 'evaluation harnesses', 'GitHub Actions'],
      github: 'https://github.com/imadk07/antumbra',
    },
    {
      id: 'pr1',
      title: 'Predictive maintenance in production',
      status: 'In progress',
      problem:
        'Unplanned equipment failures are expensive, and a model that only scores well in a notebook prevents none of them.',
      approach:
        'A failure-risk model served behind an API, with drift monitoring on its inputs and a write-up of what failed along the way.',
      decision: {
        choice:
          'Set the alert threshold from the cost of a missed failure against the cost of a false alarm.',
        reason:
          'A missed failure costs far more than an extra inspection, so accuracy alone picks the wrong threshold.',
      },
      result: 'Metrics and the write-up arrive when the project ships.',
      tags: ['Python', 'scikit-learn', 'FastAPI', 'Docker'],
      github: 'https://github.com/imadk07',
    },
    {
      id: 'pr2',
      title: 'Eval-driven local agent harness',
      status: 'In progress',
      problem: 'Agent changes are easy to make and hard to judge. Without a score, every tweak is a guess.',
      approach: 'A small local model with native tool calling, built test-first around an eval set.',
      decision: {
        choice: 'Write the eval set before the agent, and judge every change by its score.',
        reason: 'It turns prompt and tool changes into measured experiments instead of opinions.',
      },
      result: 'Eval scores arrive when the project ships.',
      tags: ['Python', 'LLM tool calling', 'evaluation harnesses', 'local models'],
      github: 'https://github.com/imadk07',
    },
  ],
  stack,
  links: [
    { label: 'GitHub', href: 'https://github.com/imadk07', display: 'github.com/imadk07' },
    { label: 'Email', href: 'mailto:0x3mad.ai@gmail.com', display: '0x3mad.ai@gmail.com' },
  ],
  openTo:
    'Open to applied ML and AI engineering roles: working out what a business actually needs, then building the agents, integrations and models that deliver it, and evals that prove they do.',
  sections: { about: 'About', projects: 'Projects', stack: 'Stack', contact: 'Contact' },
  captions: {
    a1: 'A small neural network trained to tell two shapes apart. Your pointer is its input: watch each layer light up as it decides.',
    a3: 'Training is walking downhill on the error. Drop a ball, then raise the learning rate to see it overshoot.',
    a4: 'Attention lets each word decide which other words matter to it. Hover a word to see where it looks.',
    a11: 'Grouped-query attention: several query heads share one set of keys and values, which saves memory when models run.',
    a5: "Each tool links to the ones it's used with most. Drag one and let go.",
  },
  footer: {
    built: 'Built with React, Three.js and real ML.',
    sourceLabel: 'Source on GitHub',
    sourceHref: 'https://github.com/imadk07/portfolio',
  },
  ui: {
    navLabel: 'Site links',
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
