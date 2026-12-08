import { beforeEach, describe, expect, it } from 'vitest';
import { SECTION_COUNT, scrollState, writeScroll } from './scrollState';

describe('scrollState', () => {
  beforeEach(() => {
    writeScroll({ page: 0 });
    for (let i = 0; i < SECTION_COUNT; i++) writeScroll({ section: [i, 0] });
  });

  it('has one slot per section', () => {
    expect(scrollState.sections).toHaveLength(SECTION_COUNT);
  });

  it('clamps page to 0..1', () => {
    writeScroll({ page: 1.4 });
    expect(scrollState.page).toBe(1);
    writeScroll({ page: -3 });
    expect(scrollState.page).toBe(0);
    writeScroll({ page: 0.25 });
    expect(scrollState.page).toBe(0.25);
  });

  it('clamps section progress to 0..1', () => {
    writeScroll({ section: [2, -0.5] });
    expect(scrollState.sections[2]).toBe(0);
    writeScroll({ section: [2, 9] });
    expect(scrollState.sections[2]).toBe(1);
    writeScroll({ section: [3, 0.5] });
    expect(scrollState.sections[3]).toBe(0.5);
  });

  it('ignores out-of-range or non-integer section indices', () => {
    writeScroll({ section: [7, 0.5] });
    writeScroll({ section: [-1, 0.5] });
    writeScroll({ section: [1.5, 0.5] });
    expect(scrollState.sections).toHaveLength(SECTION_COUNT);
    expect(scrollState.sections.every((v) => v === 0)).toBe(true);
  });

  it('ignores non-finite values', () => {
    writeScroll({ page: 0.5 });
    writeScroll({ page: Number.NaN });
    expect(scrollState.page).toBe(0.5);
    writeScroll({ section: [0, Number.NaN] });
    expect(scrollState.sections[0]).toBe(0);
  });

  it('keeps object identity across writes', () => {
    const state = scrollState;
    const sections = scrollState.sections;
    writeScroll({ page: 0.3, section: [1, 0.2] });
    expect(scrollState).toBe(state);
    expect(scrollState.sections).toBe(sections);
  });
});
