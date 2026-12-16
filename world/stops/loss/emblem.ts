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
  context.fill(
    new Path2D(
      'M 111,147 C 122,124 131,124 139,120 C 164,110 165,93 161,73 C 158,47 197,25 218,1 L 143,36 C 129,44 132,50 134,60 C 140,79 136,87 129,94 C 123,98 110,107 92,94 C 86,88 83,76 87,60 C 89,49 92,43 79,36 L 4,1 C 28,25 64,50 60,73 C 60,93 53,105 82,120 C 92,125 100,123 110,147 z ',
    ),
  );
  const mask = new CanvasTexture(canvas);
  mask.flipY = true;
  return mask;
}
