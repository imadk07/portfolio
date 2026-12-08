// Compile-time checks only. Run by `npm run typecheck`; never import from app code.
import type { Project } from './content';

// @ts-expect-error a project without a decision must not compile
export const missingDecision: Project = {
  id: 'pr1',
  title: 't',
  status: 's',
  problem: 'p',
  approach: 'a',
  result: 'r',
  tags: ['Python'],
  github: 'g',
};

export const unknownTag: Project = {
  id: 'pr1',
  title: 't',
  status: 's',
  problem: 'p',
  approach: 'a',
  decision: { choice: 'c', reason: 'r' },
  result: 'r',
  // @ts-expect-error 'Rust' is not a stack item
  tags: ['Rust'],
  github: 'g',
};
