// Project file checks: every real file parses, and a missing or misspelt field names itself.
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getProjects } from './projects';
import { parseProjectMeta } from './projectSchema';

const valid = {
  title: 'T',
  summary: 'S',
  order: 1,
  tags: ['Python'],
  problem: 'P',
  approach: 'A',
  decision: 'D',
  decisionWhy: 'W',
};

describe('project files', () => {
  it('parses every file in content/projects', async () => {
    const files = readdirSync('content/projects').filter((f) => f.endsWith('.mdx'));
    const projects = await getProjects();
    expect(projects.map((p) => p.slug).sort()).toEqual(files.map((f) => f.replace('.mdx', '')).sort());
  });

  it('names the file and the field when decision is missing', () => {
    const { decision: _decision, ...rest } = valid;
    expect(() => parseProjectMeta('broken.mdx', rest)).toThrow(/broken\.mdx.*decision/);
  });

  it('rejects an unknown key such as a misspelt field', () => {
    expect(() => parseProjectMeta('typo.mdx', { ...valid, decison: 'x' })).toThrow(/decison/);
  });
});
