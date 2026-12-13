/** Number of scroll-driven sections on the page. */
export const SECTION_COUNT = 5;

/**
 * Plain mutable object read inside `useFrame` (DESIGN 7.3). Never replaced,
 * never React state: mutate it through `writeScroll`.
 */
export const scrollState: { page: number; sections: number[] } = {
  page: 0,
  sections: Array.from({ length: SECTION_COUNT }, () => 0),
};

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function writeScroll(next: {
  page?: number;
  section?: readonly [index: number, progress: number];
}): void {
  if (next.page !== undefined && Number.isFinite(next.page)) {
    scrollState.page = clamp01(next.page);
  }
  if (next.section !== undefined) {
    const [index, progress] = next.section;
    if (Number.isInteger(index) && index >= 0 && index < SECTION_COUNT && Number.isFinite(progress)) {
      scrollState.sections[index] = clamp01(progress);
    }
  }
}
