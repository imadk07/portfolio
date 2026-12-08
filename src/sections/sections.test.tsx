import { act, render, screen, within } from '@testing-library/react';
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

  it('names the home link with its visible text and is not a heading', () => {
    render(<LinkBar />);
    expect(screen.queryByRole('heading')).toBeNull();
    const home = screen.getByRole('link', { name: new RegExp(content.name) });
    expect(home.getAttribute('href')).toBe('#hero');
    expect(home.getAttribute('aria-label')).toBeNull();
    expect(home.textContent).toContain(content.name);
  });

  it('flips data-scrolled only when scrollY crosses 80px', () => {
    const { container } = render(<LinkBar />);
    const header = container.querySelector('header');
    const scrollTo = (y: number) => {
      act(() => {
        Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
        window.dispatchEvent(new Event('scroll'));
      });
    };
    expect(header?.getAttribute('data-scrolled')).toBe('false');
    scrollTo(79);
    expect(header?.getAttribute('data-scrolled')).toBe('false');
    scrollTo(81);
    expect(header?.getAttribute('data-scrolled')).toBe('true');
    scrollTo(0);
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
      expect(
        within(card).getByRole('link', { name: `${content.ui.projectGithub} ${p.title}` }),
      ).toBeTruthy();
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
