// The tools list, in groups. Adding a tool here adds it to the Stack section.
export const stack = [
  {
    group: 'ML and data',
    items: ['Python', 'pandas', 'NumPy', 'scikit-learn', 'Jupyter notebooks', 'ChromaDB'],
  },
  {
    group: 'Deep learning',
    items: ['PyTorch'],
  },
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

// Names match the pivots exported from Blender. Keep the text usable without WebGL.
export const tools: Record<StackItem, string> = {
  Python: 'python',
  pandas: 'pandas',
  NumPy: 'numpy',
  'scikit-learn': 'scikitlearn',
  'Jupyter notebooks': 'jupyter',
  ChromaDB: 'chroma',
  PyTorch: 'pytorch',
  'LLM tool calling': 'calling',
  'AI agents': 'agents',
  'evaluation harnesses': 'evaluation',
  'retrieval (RAG)': 'retrieval',
  'local models': 'local',
  OpenTelemetry: 'opentelemetry',
  JavaScript: 'javascript',
  TypeScript: 'typescript',
  'Node.js': 'nodedotjs',
  Express: 'express',
  React: 'react',
  'Next.js': 'nextdotjs',
  FastAPI: 'fastapi',
  Docker: 'docker',
  'AWS (S3, CloudFront)': 'amazonwebservices',
  'GitHub Actions': 'githubactions',
  Git: 'git',
};
export const stackLabels = {
  previous: 'Previous cluster',
  next: 'Next cluster',
};
