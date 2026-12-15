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
    description: 'Explore Imad’s work in predictive modelling, automation and applied machine learning.',
    titleSuffix: ' | Imad',
  },
  name: 'Imad',
  role: 'Applied ML and AI engineer',
  hook: 'I build software that predicts equipment failures, automates routine work and helps people make decisions.',
  scrollCue: 'Scroll to the work',
  introduction:
    'I’m a self-taught engineer. I like following a problem all the way from the first experiment to the person who’ll use the result.',
  about: [
    {
      title: 'Origins',
      paragraphs: [
        'I learned to build software by making small things and figuring out why they broke. With machine learning, I ran into a different puzzle. A program can run exactly as written and still give someone poor advice.',
        'That’s what keeps me interested. Once a model gives me a prediction, I want to know who needs it, how much time they have to act and what happens if it’s wrong.',
      ],
    },
    {
      title: 'Experience',
      paragraphs: [
        'I work on automation and the connections between software systems. Sometimes that means giving an AI agent a tool it can call. Other times it means putting a predictive model behind an API so another application can use it.',
        'For a maintenance project, I built a service that estimates the risk of failure. I also added a way to spot changes in the incoming data. That gives me a reason to check whether the model still fits the equipment it’s seeing.',
      ],
    },
    {
      title: 'How I learn',
      paragraphs: [
        'I start with a question I can test. When I built a local AI agent, I wrote down the tasks I wanted it to handle before writing the agent. Running the same tasks after each change made it easier to see where an apparent improvement came from.',
        'I write up the surprises, too. In one study, I found that gaps in test coverage didn’t reliably predict failures. That result was worth keeping. It changed the question I wanted to ask next.',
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
  openTo: 'I’m open to applied ML and AI engineering roles. I’d love to hear what you’re building.',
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
