// Tests for the privacy gate.
import { describe, expect, it } from 'vitest';
import { CONTACT_EMAIL, scanText } from './privacy-check.ts';

const rules = (text: string) => scanText(text, 'x').map((f) => f.rule);

describe('scanText', () => {
  it('flags UK phone numbers', () => {
    expect(rules('call +44 7700 900123')).toEqual(['phone']);
    expect(rules('call 07700 900123')).toEqual(['phone']);
    expect(rules('call 07700900123.')).toEqual(['phone']);
    expect(rules('call 07700 900 123')).toEqual(['phone']);
    expect(rules('call +1 555 123 4567')).toEqual(['phone']);
    expect(rules('call +1-555-123-4567')).toEqual(['phone']);
    expect(rules('call 020 7946 0958')).toEqual(['phone']);
  });

  it('ignores names, ages, colours and plain numbers', () => {
    expect(scanText('Imad, 19, UK, #e84773 and #100d26 and 1234567890123', 'x')).toEqual([]);
    expect(scanText('v0.187.0 0.0770090012 width:1280px', 'x')).toEqual([]);
  });

  it('allows only the contact email', () => {
    expect(scanText(CONTACT_EMAIL, 'x')).toEqual([]);
    expect(scanText(`mailto:${CONTACT_EMAIL.toUpperCase()}`, 'x')).toEqual([]);
    expect(scanText('someone@example.com', 'f.js')).toEqual([
      { rule: 'email', match: 'someone@example.com', where: 'f.js' },
    ]);
  });

  it('reports a repeated email once', () => {
    expect(rules('a@b.co and a@b.co')).toEqual(['email']);
  });

  it('does not flag scoped package names', () => {
    expect(scanText('@react-three/fiber @types/node', 'x')).toEqual([]);
  });
});
