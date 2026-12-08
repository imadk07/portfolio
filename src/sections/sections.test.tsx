import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { content } from '../content';
import { LinkBar } from './LinkBar';
import { Projects } from './Projects';
import { Stack } from './Stack';
import { App } from '../App';

describe('LinkBar', () => {
  it('has GitHub, LinkedIn and Email links with the content hrefs', () => {
    render(<LinkBar />);
    const nav = screen.getByRole('navigation', { name: content.ui.navLabel });
    for (const link of content.links) {
      const a = within(nav).getByRole('link', { name: link.label });
      expect(a.getAttribute('href')).toBe(link.href);
      expect(a.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('is not a heading and marks scroll state only on crossing 80px', () => {
    const { container } = render(<LinkBar />);
    expect(screen.queryByRole('heading')).toBeNull();
    const header = container.querySelector('header');
    expect(header?.getAttribute('data-scrolled')).toBe('false');
  });
});

describe('page', () => {
  it('has exactly four h2s with the section titles', () => {
    render(<App />);
    const h2s = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(h2s).toEqual(Object.values(content.sections));
  });
});

describe('Projects', () => {
  it('shows each decision choice and reason and every tag', () => {
    render(<Projects />);
    for (const p of content.projects) {
      const card = screen.getByRole('article', { name: p.title });
      expect(within(card).getByText(p.decision.choice)).toBeTruthy();
      expect(within(card).getByText(p.decision.reason)).toBeTruthy();
      for (const tag of p.tags) expect(within(card).getByText(tag)).toBeTruthy();
    }
  });
});

describe('Stack', () => {
  it('renders five groups as lists', () => {
    render(<Stack />);
    expect(screen.getAllByRole('list')).toHaveLength(5);
    for (const g of content.stack) {
      expect(screen.getByRole('heading', { name: g.group })).toBeTruthy();
      expect(screen.getAllByRole('listitem').length).toBe(
        content.stack.reduce((n, x) => n + x.items.length, 0),
      );
    }
  });
});
