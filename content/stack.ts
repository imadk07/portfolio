// The tools list, in groups. Adding a tool here adds it to the Stack section.
export const stack = [
  {
    group: 'ML and data',
    items: [
      'Python',
      'pandas',
      'NumPy',
      'scikit-learn',
      'Jupyter notebooks',
      'ChromaDB'
    ]
  },
  {
    group: 'Deep learning',
    items: [
      'PyTorch'
    ]
  },
  {
    group: 'AI engineering and agents',
    items: [
      'LLM tool calling',
      'AI agents',
      'evaluation harnesses',
      'retrieval (RAG)',
      'local models',
      'OpenTelemetry'
    ]
  },
  {
    group: 'Web and backend',
    items: [
      'JavaScript',
      'TypeScript',
      'Node.js',
      'Express',
      'React',
      'Next.js',
      'FastAPI'
    ]
  },
  {
    group: 'Cloud and delivery',
    items: [
      'Docker',
      'AWS (S3, CloudFront)',
      'GitHub Actions',
      'Git'
    ]
  }
] as const;

export type StackItem = (typeof stack)[number]['items'][number];
