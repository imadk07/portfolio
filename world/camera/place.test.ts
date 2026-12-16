// The place maths: a place measured in one layout lands on the same stop or travel in another.
import { describe, expect, it } from 'vitest';
import { keepPlace, placeAt, scrollFor, takePlace, type Marks } from './place';

const VIEWPORT = 800;

/** Five stacked sections with a spacer of `travel` px after each of the first four, each with a `margin` px scroll margin. */
function layout(heights: number[], travel: number, margin = 0): Marks {
  const sections: Marks['sections'] = [];
  const travels: Marks['travels'] = [];
  let top = 0;
  heights.forEach((height, i) => {
    sections.push({ top, height });
    top += height;
    if (i < heights.length - 1) {
      travels.push({ top, height: travel });
      top += travel;
    }
  });
  return { sections, margins: heights.map(() => margin), travels, width: 1280 };
}

const on = layout([800, 900, 2400, 1600, 800], 640);
const off = layout([800, 500, 1800, 1200, 500], 0, 80);

describe('place', () => {
  it('keeps a stop across the world turning off and on', () => {
    const stack = on.sections[3]!.top;
    const place = placeAt(stack, on);
    expect(place).toEqual({ index: 3, part: 'stop', ratio: 0 });
    expect(scrollFor(place, off, VIEWPORT)).toBe(off.sections[3]!.top);
    expect(scrollFor(placeAt(off.sections[3]!.top, off), on, VIEWPORT)).toBe(stack);
  });

  it('counts a section parked under the link bar by a fragment link as at the top', () => {
    expect(placeAt(off.sections[2]!.top - 80, off)).toEqual({ index: 2, part: 'stop', ratio: 0 });
  });

  it('keeps the fraction through a section and through a travel', () => {
    const projects = on.sections[2]!;
    expect(scrollFor(placeAt(projects.top + projects.height / 4, on), off, VIEWPORT)).toBe(
      off.sections[2]!.top + off.sections[2]!.height / 4,
    );
    const travel = on.travels[1]!;
    const place = placeAt(travel.top + travel.height * 0.3, on);
    expect(place).toEqual({ index: 1, part: 'travel', ratio: 0.3 });
    const phone = layout([800, 1100, 2600, 1800, 800], 400);
    expect(scrollFor(place, phone, VIEWPORT)).toBeCloseTo(phone.travels[1]!.top + 120);
  });

  it('maps a travel onto flat spacers by its nearer end', () => {
    const early = scrollFor({ index: 2, part: 'travel', ratio: 0.2 }, off, VIEWPORT);
    expect(early).toBe(off.sections[2]!.top + off.sections[2]!.height - VIEWPORT);
    expect(scrollFor({ index: 2, part: 'travel', ratio: 0.7 }, off, VIEWPORT)).toBe(off.sections[3]!.top);
  });

  it('resumes the kept place only if the visitor has not scrolled since', () => {
    expect(takePlace(0, off)).toBeNull();
    keepPlace({ index: 2, part: 'travel', ratio: 0.3 }, 1234);
    expect(takePlace(1234, off)).toEqual({ index: 2, part: 'travel', ratio: 0.3 });
    keepPlace({ index: 2, part: 'travel', ratio: 0.3 }, 1234);
    expect(takePlace(off.sections[4]!.top, off)).toEqual({ index: 4, part: 'stop', ratio: 0 });
  });
});
