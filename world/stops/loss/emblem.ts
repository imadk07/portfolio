import { emblemPath } from '../../emblemPath';
// The emblem drawn over the rolling ball at each project: a white canvas mask, tinted by its sprite material.
import { CanvasTexture } from 'three';

// Geass emblem by Koveras. See /credits.txt for source and CC BY-SA 3.0 license.
export function makeEmblem() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 176;
  const context = canvas.getContext('2d')!;
  context.scale(256 / 222, 176 / 150);
  context.fillStyle = '#ffffff';
  context.fill(new Path2D(emblemPath));
  const mask = new CanvasTexture(canvas);
  mask.flipY = true;
  return mask;
}
