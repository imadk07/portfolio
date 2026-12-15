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
  stops: Record<'input' | 'embedding' | 'loss' | 'tools' | 'output', string>;
  captions: { network: string; lossLandscape: string; stack: string };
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
      'Imad is an applied ML and AI engineer with a background in data science, mathematics and software engineering.',
    titleSuffix: ' | Imad',
  },
  name: 'Imad',
  role: 'Applied ML and AI engineer',
  hook: 'I turn data into working software, from the first experiment to the systems that run it.',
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
        'My work spans data science, machine learning and software engineering. I clean and process data, build models and design the interfaces that let other people use them.',
        'I look at the whole system when deciding what to improve. Sometimes a better model matters most. Other times, the biggest gain comes from collecting better data or making a result easier to interpret.',
      ],
    },
    {
      title: 'How I learn',
      paragraphs: [
        'I learn by trying to reproduce an idea. I read the paper, build the smallest version I can test and compare it with a simpler approach.',
        'When a result surprises me, I keep a record of what changed and what stayed fixed. Revisiting those notes often gives me a better research question.',
      ],
    },
    {
      title: 'Direction',
      paragraphs: [
        'I’m drawn to the boundary between research and engineering. I want to understand which results hold up when the assumptions behind an experiment change.',
        'I’m especially interested in how people work with uncertainty. What should a system explain, and when should it leave a decision to a person?',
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
  // The five stops of the world, in camera order. Shown in the Stops list and used as hotspot names.
  stops: {
    input: 'Home',
    embedding: 'About',
    loss: 'Projects',
    tools: 'Stack',
    output: 'Contact',
  },
  captions: {
    network: 'The layers light up in sequence as you enter the portfolio.',
    lossLandscape: 'Scroll to follow the ball downhill. Each ring marks a project.',
    stack: 'The tools I use across data, modelling and software engineering.',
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
