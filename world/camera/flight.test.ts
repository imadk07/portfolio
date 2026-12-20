import { describe, it, expect } from 'vitest';
import { Vector3 } from 'three';
import { cameraAt } from './flight';
import { STOPS, keyframe } from '../stations';
import { routes, signalAt } from '../signal';

describe('portrait to About', () => {
  for (const phone of [false, true]) {
    it('clears the portrait and passes through the layers on ' + (phone ? 'phone' : 'desktop'), () => {
      expect(cameraAt(0, 0, phone)).toEqual(keyframe(STOPS[0]!, phone));
      const final = keyframe(STOPS[1]!, phone);
      const end = cameraAt(0, 1, phone);
      expect(new Vector3(...end.position).distanceTo(new Vector3(...final.position))).toBeLessThan(0.001);
      expect(new Vector3(...end.target).distanceTo(new Vector3(...final.target))).toBeLessThan(0.001);
      let crossed = false;
      let entered = false;
      let lastZ = Infinity;
      for (let i = 0; i <= 100; i++) {
        const { position, target } = cameraAt(0, i / 100, phone);
        const eye = new Vector3(...position);
        expect(eye.z).toBeLessThan(lastZ);
        lastZ = eye.z;
        expect(eye.distanceTo(new Vector3(...STOPS[0]!.position))).toBeGreaterThan(1.35);
        expect(eye.distanceTo(new Vector3(...target))).toBeGreaterThan(3);
        if (eye.distanceTo(new Vector3(-2.2, 4.45, 5.5)) < 0.1) entered = true;
        if (eye.z < 11.5 && eye.z > 8.4 && Math.abs(eye.x) < 2 && eye.y < 4.6) crossed = true;
      }
      for (let i = 58; i <= 100; i++) {
        const { position, target } = cameraAt(0, i / 100, phone);
        const eye = new Vector3(...position);
        expect(eye.x).toBeCloseTo(-2.2, 4);
        expect(eye.y).toBeCloseTo(4.45, 4);
        expect(target[0]).toBeCloseTo(eye.x, 4);
        expect(target[1]).toBeCloseTo(eye.y, 4);
      }
      expect(entered).toBe(true);
      expect(crossed).toBe(true);
    });
  }
  it('passes the signal from the input layer into the About route', () => {
    expect(signalAt(0, 0.55, 0)).toBe(0);
    expect(signalAt(0, 0.775, 0)).toBeCloseTo(0.5);
    expect(signalAt(0, 1, 0)).toBe(1);
  });
});

describe('About connection', () => {
  for (const phone of [false, true]) {
    it('tracks the pulse and settles at Projects on ' + (phone ? 'phone' : 'desktop'), () => {
      const strand = routes()[1]!;
      const samples = strand.getSpacedPoints(200);
      const final = keyframe(STOPS[2]!, phone);
      const entry = cameraAt(1, 0, phone);
      expect(entry).toEqual(keyframe(STOPS[1]!, phone));
      for (let i = 40; i <= 58; i++) {
        const t = i / 100;
        const frame = cameraAt(1, t, phone);
        const lead = strand.getPointAt(signalAt(1, t, 0) - 1);
        const eye = new Vector3(...frame.position);
        expect(Math.min(...samples.map((p) => p.distanceTo(eye)))).toBeLessThan(0.72);
        expect(lead.distanceTo(new Vector3(...frame.target))).toBeLessThan(0.16);
      }
      const end = cameraAt(1, 1, phone);
      expect(new Vector3(...end.position).distanceTo(new Vector3(...final.position))).toBeLessThan(0.001);
      expect(new Vector3(...end.target).distanceTo(new Vector3(...final.target))).toBeLessThan(0.001);
      expect(end.fov).toEqual(final.fov);
    });
  }
});
