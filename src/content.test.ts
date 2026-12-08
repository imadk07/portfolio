import { describe, expect, it } from 'vitest';
import { content } from './content';

const EM_DASH = String.fromCharCode(0x2014);

function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}

describe('content', () => {
  it('names the person and role', () => {
    expect(content.name).toBe('Imad');
    expect(content.role).toBe('Applied ML and AI engineer');
  });

  it('has three or four about sentences', () => {
    expect([3, 4]).toContain(content.about.length);
  });

  it('has two projects, each with a decision', () => {
    expect(content.projects.map((p) => p.id)).toEqual(['pr1', 'pr2']);
    for (const p of content.projects) {
      expect(p.decision.choice).not.toBe('');
      expect(p.decision.reason).not.toBe('');
    }
  });

  it('lists the five stack groups in order', () => {
    expect(content.stack.map((g) => g.group)).toEqual([
      'ML and data',
      'Deep learning',
      'AI engineering and agents',
      'Web and backend',
      'Cloud and delivery',
    ]);
  });

  it('has exactly the GitHub and Email contact links', () => {
    expect(content.links.map((l) => [l.label, l.href])).toEqual([
      ['GitHub', 'https://github.com/imadk07'],
      ['Email', 'mailto:0x3mad.ai@gmail.com'],
    ]);
  });

  it('has only the GitHub and Email links and no mention of the removed network', () => {
    const removed = ['linked', 'in'].join('');
    expect(content.links.map((l) => l.label)).toEqual(['GitHub', 'Email']);
    for (const s of strings(content)) expect(s.toLowerCase()).not.toContain(removed);
  });

  it('has interface labels for the link bar and project cards', () => {
    expect(content.ui.navLabel).not.toBe('');
    expect(content.ui.homeLabel).not.toBe('');
    expect(Object.values(content.ui.projectFields)).toHaveLength(4);
    expect(content.ui.projectGithub).not.toBe('');
  });

  it('contains no em dash, no phone number and only the one email', () => {
    const all = strings(content);
    expect(all.length).toBeGreaterThan(20);
    for (const s of all) {
      expect(s).not.toContain(EM_DASH);
      expect(s).not.toMatch(/\+?\d[\d\s().-]{8,}\d/);
    }
    const emails = all.flatMap((s) => s.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) ?? []);
    expect(new Set(emails)).toEqual(new Set(['0x3mad.ai@gmail.com']));
  });
});
