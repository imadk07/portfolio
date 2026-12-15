// Profile copy: name, role, hook, About text, links and the interface labels. Projects and stack have their own files.
export type Link = { label: 'GitHub' | 'Email'; href: string; display: string };

type Content = {
  site: { title: string; description: string; titleSuffix: string };
  name: string;
  role: string;
  hook: string;
  scrollCue: string;
  about: readonly { title: string; paragraphs: readonly string[] }[];
  introduction: string;
  links: readonly Link[];
  openTo: string;
  sections: { about: string; projects: string; stack: string; contact: string };
  stops: Record<'input' | 'embedding' | 'traces' | 'loss' | 'tools' | 'output', string>;
  captions: { network: string; lossLandscape: string; stack: string };
  footer: { built: string; sourceLabel: string; sourceHref: string };
  ui: {
    navLabel: string;
    pulse: string;
    closeMap: string;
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
    description:
      'Imad is an applied ML and AI engineer with a background in data science, mathematics and software engineering.',
    titleSuffix: ' | Imad',
  },
  name: 'Imad',
  role: 'Applied ML and AI engineer',
  hook: 'I build prediction services and AI agents, then measure how they perform in production.',
  scrollCue: 'Scroll to the work',
  introduction:
    'My background spans mathematics, data science and software engineering. I start with the decision someone needs to make and work back to the data and software it takes to support it.',
  about: [
    {
      title: 'Origins',
      paragraphs: [
        'I taught myself to program by building small tools and working out why they broke. With machine learning, I ran into a different puzzle. A program can run exactly as written and still give someone poor advice.',
        'That’s what keeps me interested. Once a model gives me a prediction, I want to know who needs it, how much time they have to act and what happens if it’s wrong.',
      ],
    },
    {
      title: 'Experience',
      paragraphs: [
        'My work spans data cleaning and processing, predictive modelling and the APIs that connect models to other software. When I clean a dataset, I look for information I might accidentally erase. A missing reading, for instance, could be the first sign of a sensor fault.',
        'For a maintenance service, I weighed the cost of an unnecessary inspection against the cost of missing a fault. That trade-off shaped when the service should raise an alert.',
      ],
    },
    {
      title: 'How I learn',
      paragraphs: [
        'I start with a question I can test. When I built a local AI agent, I wrote down the tasks I wanted it to handle before writing the agent. Running the same tasks after each change made it easier to see where an apparent improvement came from.',
        'I also write up results that challenge my assumptions. In one study, gaps in test coverage were a poor predictor of failure. In another, failures clustered in those gaps. Now I use coverage to decide where to investigate and inspect the individual runs to understand what happened.',
      ],
    },
    {
      title: 'Direction',
      paragraphs: [
        'I’m interested in what happens to a model after it goes live. A shift in the data could mean the world has changed, a sensor is failing or someone has changed how a value gets recorded. Each calls for a different response.',
        'One question I’d like to research is which changes deserve a person’s attention. I’d compare different ways of flagging problems and look at how quickly each one catches a real issue, alongside the time people spend chasing false alarms.',
      ],
    },
  ],
  links: [
    { label: 'GitHub', href: 'https://github.com/imadk07', display: 'github.com/imadk07' },
    { label: 'Email', href: 'mailto:0x3mad.ai@gmail.com', display: '0x3mad.ai@gmail.com' },
  ],
  openTo:
    'I’m open to applied ML and AI engineering roles. If you’re building a system that people will rely on, I’d like to hear about the decisions it needs to support.',
  sections: { about: 'About', projects: 'Projects', stack: 'Stack', contact: 'Contact' },
  // The six stops of the world, in camera order. Shown in the Stops list and used as hotspot names.
  stops: {
    input: 'Home',
    embedding: 'About',
    traces: 'Featured project',
    loss: 'More projects',
    tools: 'Stack',
    output: 'Contact',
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
    pulse: 'Explore the network',
    closeMap: 'Close map',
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
