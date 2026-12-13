// Tests for the transmission material counter.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { trackTransmission, transmissionCount } from './materials';

describe('transmission counter (D11)', () => {
  const offs: (() => void)[] = [];
  afterEach(() => {
    offs.splice(0).forEach((off) => off());
    vi.restoreAllMocks();
  });

  it('counts mounted transmission objects up and down', () => {
    expect(transmissionCount()).toBe(0);
    offs.push(trackTransmission());
    offs.push(trackTransmission());
    expect(transmissionCount()).toBe(2);
    offs.pop()?.();
    expect(transmissionCount()).toBe(1);
  });

  it('warns once more than 2 are mounted', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    offs.push(trackTransmission(), trackTransmission());
    expect(warn).not.toHaveBeenCalled();
    offs.push(trackTransmission());
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('ignores a second call of the same release function', () => {
    const off = trackTransmission();
    off();
    off();
    expect(transmissionCount()).toBe(0);
  });
});
