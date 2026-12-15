// The world's layout as plain numbers: stops, the data stream, camera keyframes, travel waypoints and hotspots (DESIGN 5.0).
// Metres; x is east, z is south, y is up. Values are tuned by eye in Task 4. Checked once at module load.
export type StopId = 'input' | 'embedding' | 'traces' | 'loss' | 'tools' | 'output';
export type Vec3 = readonly [number, number, number];
export interface Keyframe {
  position: Vec3;
  target: Vec3;
  fov: number;
}
export interface Stop {
  id: StopId;
  /** The element id the stop's hold zone starts at. */
  anchor: string;
  position: Vec3;
  hotspot: Vec3;
  camera: { desktop: Keyframe; phone: Keyframe };
  textSide: 'left' | 'right';
}
export interface Travel {
  from: StopId;
  to: StopId;
  via: readonly Vec3[];
  phoneVia?: readonly Vec3[];
  targetVia: readonly Vec3[];
}

// Keyframes frame each subject on the side away from its section's text (textSide). Desktop, at 1280 x 800: the subject
// sits in the free half, about 500 px across (the ring 360 px, right of the hero text). Phones, at 360 x 780: the subject
// is centred behind the full-width text, about 340 px across (the ring 150 px, above the hero text). Fitted by projecting
// each placeholder's bounds, then checked by eye; rounded to 2 decimals.
export const STOPS: readonly Stop[] = [
  {
    id: 'input',
    anchor: 'hero',
    position: [0, 1, 14],
    hotspot: [0, 3.5, 14], // position plus 2.5 in y
    camera: {
      desktop: { position: [0, 1.3, 19.8], target: [-1.26, 1.12, 14], fov: 46 },
      phone: { position: [0, 2, 24], target: [0, -2.05, 14], fov: 72 },
    },
    textSide: 'left',
  },
  {
    id: 'embedding',
    anchor: 'about',
    position: [-13, 2, 4],
    hotspot: [-13, 4.5, 4],
    camera: {
      desktop: { position: [-2.2, 4.3, 8.3], target: [-11.85, 2.15, 0.86], fov: 40 },
      phone: { position: [-2.2, 5.2, 10.8], target: [-13, -0.7, 4], fov: 55 },
    },
    textSide: 'right',
  },
  {
    id: 'traces',
    anchor: 'projects',
    position: [-10, 5, -10],
    hotspot: [-10, 7.5, -10],
    camera: {
      desktop: { position: [-2.02, 9.01, 7.1], target: [-13.72, 4.99, -8.26], fov: 35 },
      phone: { position: [0.12, 10.09, 11.71], target: [-9.56, 6.03, -10.45], fov: 41 },
    },
    textSide: 'left',
  },
  {
    id: 'loss',
    anchor: 'loss-landscape',
    position: [4, -3, -13],
    hotspot: [4, -0.5, -13],
    camera: {
      desktop: { position: [4, 7.33, 8.31], target: [10.48, -3.52, -13.27], fov: 40 },
      phone: { position: [4, 12.55, 15.66], target: [4, -1.94, -14.19], fov: 46 },
    },
    textSide: 'right',
  },
  {
    id: 'tools',
    anchor: 'stack',
    position: [14, 3, -2],
    hotspot: [14, 5.5, -2],
    camera: {
      desktop: { position: [0.99, 5.81, 0.29], target: [13.37, 3.14, -5.74], fov: 40 },
      phone: { position: [-0.18, 6.06, 0.5], target: [14.16, 3.75, -2.01], fov: 46 },
    },
    textSide: 'left',
  },
  {
    id: 'output',
    anchor: 'contact',
    position: [3, 1, 13],
    hotspot: [3, 1, 13], // the stream's last node beside the ring, so no lift
    camera: {
      desktop: { position: [2.99, 33.14, 36.11], target: [-15.41, -0.92, 3.12], fov: 50 },
      phone: { position: [3.63, 41.45, 45.32], target: [0.09, 2.16, -0.52], fov: 56 },
    },
    textSide: 'left',
  },
];

// Rise above the network before looking west. Keep the layers centred through the first bank.
export const TRAVELS: readonly Travel[] = [
  {
    from: 'input',
    to: 'embedding',
    via: [
      [2.6, 7.8, 16],
      [2.3, 11.4, 15],
      [-3.6, 6.1, 9.6],
    ],
    phoneVia: [
      [2, 13, 19],
      [1.8, 14, 17],
      [-3.6, 7.9, 10.4],
    ],
    targetVia: [
      [0, 1, 10],
      [-0.35, 1.8, 9.7],
      [-10, 2, 4],
    ],
  }, // rising over the ring, banking left
  { from: 'embedding', to: 'traces', via: [[-3.2, 7.5, 8.6]], targetVia: [[-12.69, 3.61, -4.04]] }, // a crane up, the clusters falling away
  { from: 'traces', to: 'loss', via: [[1, 5.5, 5.5]], targetVia: [[-1.62, 0.74, -10.77]] }, // a dive along a track, east under the trace graph
  { from: 'loss', to: 'tools', via: [[4.5, 8, 4]], targetVia: [[11.93, -0.19, -9.5]] }, // a rising orbit round to the constellation
  { from: 'tools', to: 'output', via: [[1.5, 15, 16]], targetVia: [[-1.02, 1.11, -1.31]] }, // a pull back and up over the whole loop
];

// Control points of the data stream, in flow order; it ends in the ring.
export const STREAM: readonly Vec3[] = [
  [0, 1, 6],
  [-8, 1.5, 6],
  [-13, 2, 4],
  [-13, 3.5, -3],
  [-10, 5, -10],
  [-3, 2, -13],
  [4, -2.5, -13],
  [11, 0, -9],
  [14, 3, -2],
  [9, 2, 8],
  [3, 1, 13],
];

// The loss stop's grey placeholder: a fixed two-valley height function, no ML (D29). Coordinates are local to the loss stop.
export const LOSS_PLACEHOLDER = {
  valleys: [
    { depth: 2.2, x: -2.5, z: 0, width: 6 }, // deep valley: depth below the plane, centre x and z, spread
    { depth: 1.6, x: 3, z: -1, width: 4 }, // shallow valley: depth, centre x and z, spread
  ],
  size: [12, 8], // plane width (x) and depth (z) in metres
  segments: [48, 32], // grid segments across x and z
} as const;

export function keyframe(stop: Stop, phone: boolean): Keyframe {
  return phone ? stop.camera.phone : stop.camera.desktop;
}

const IDS: readonly StopId[] = ['input', 'embedding', 'traces', 'loss', 'tools', 'output'];

function validate(): void {
  const fail = (what: string): never => {
    throw new Error(`stations.ts: ${what}`);
  };
  if (STOPS.length !== 6) fail(`expected 6 stops, found ${STOPS.length}`);
  if (TRAVELS.length !== 5) fail(`expected 5 travels, found ${TRAVELS.length}`);
  if (STREAM.length < 4) fail(`expected at least 4 stream points, found ${STREAM.length}`);
  STOPS.forEach((stop, i) => {
    if (stop.id !== IDS[i]) fail(`stop ${i} should be "${IDS[i]}", found "${stop.id}"`);
  });
  TRAVELS.forEach((travel, i) => {
    if (travel.from !== IDS[i] || travel.to !== IDS[i + 1]) fail(`travel ${i} should run ${IDS[i]} to ${IDS[i + 1]}`);
  });
  const finite = (label: string, values: readonly number[]): void => {
    if (!values.every(Number.isFinite)) fail(`${label} has a number that is not finite`);
  };
  for (const stop of STOPS) {
    finite(`${stop.id} position`, stop.position);
    finite(`${stop.id} hotspot`, stop.hotspot);
    for (const kind of ['desktop', 'phone'] as const) {
      const k = stop.camera[kind];
      finite(`${stop.id} ${kind} camera`, [...k.position, ...k.target, k.fov]);
    }
  }
  for (const travel of TRAVELS)
    finite(`travel ${travel.from} to ${travel.to}`, [...travel.via.flat(), ...travel.targetVia.flat()]);
  for (const point of STREAM) finite('stream', point);
  LOSS_PLACEHOLDER.valleys.forEach((v) => finite('LOSS_PLACEHOLDER valley', [v.depth, v.x, v.z, v.width]));
  finite('LOSS_PLACEHOLDER size and segments', [...LOSS_PLACEHOLDER.size, ...LOSS_PLACEHOLDER.segments]);
}

validate();
