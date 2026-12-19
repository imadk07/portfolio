// The world's layout as plain numbers: stops, the data stream, camera keyframes, travel waypoints and hotspots (DESIGN 5.0).
// Metres; x is east, z is south, y is up. Values are tuned by eye in Task 4. Checked once at module load.
export type StopId = 'input' | 'embedding' | 'loss' | 'tools' | 'output';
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
  /** The shot while the visitor inspects the stop (the Inspect control hides the page text). */
  inspect: { desktop: Keyframe; phone: Keyframe };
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
// Inspection shots: the Input stop has its own (the approved Blender three-quarter view of the network on desktop).
// The others keep the stop's camera position, aim at the stop's centre, and narrow the field of view to 0.86 times
// the stop's on desktop or widen it by 10 degrees on phones.
export const STOPS: readonly Stop[] = [
  {
    id: 'input',
    anchor: 'hero',
    position: [0, 1, 14],
    hotspot: [0, 3.5, 14], // position plus 2.5 in y
    camera: {
      desktop: { position: [-1.55, 1.9, 19.55], target: [-1.28, 1.13, 13.65], fov: 46 },
      phone: { position: [-0.9, 2.4, 23.85], target: [0, -2.08, 14], fov: 72 },
    },
    inspect: {
      desktop: { position: [5.6, 11.4, 19.6], target: [0, 2.4, 9.9], fov: 46 },
      phone: { position: [2, 13, 19], target: [0, 1.9, 10], fov: 65 },
    },
    textSide: 'left',
  },
  {
    id: 'embedding',
    anchor: 'about',
    position: [-2.2, 4.45, -4.7],
    hotspot: [-2.2, 6.95, -4.7],
    camera: {
      desktop: { position: [-2.2, 4.45, 3.3], target: [-2.2, 4.45, -4.7], fov: 40 },
      phone: { position: [-2.2, 4.45, 3.3], target: [-2.2, 4.45, -4.7], fov: 55 },
    },
    inspect: {
      desktop: { position: [-2.2, 4.45, 3.3], target: [-2.2, 4.45, -4.7], fov: 34.4 },
      phone: { position: [-2.2, 4.45, 3.3], target: [-2.2, 4.45, -4.7], fov: 65 },
    },
    textSide: 'right',
  },
  {
    id: 'loss',
    anchor: 'projects',
    position: [4, -3, -13],
    hotspot: [4, -0.5, -13],
    camera: {
      desktop: { position: [2, 1.8, -6], target: [2, -3, -13], fov: 40 },
      phone: { position: [0, 1, -7], target: [0, -5.5, -13], fov: 49 },
    },
    inspect: {
      desktop: { position: [2, 1.8, -6], target: [4, -3, -13], fov: 34.4 },
      phone: { position: [0, 1, -7], target: [4, -3, -13], fov: 59 },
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
    inspect: {
      desktop: { position: [0.99, 5.81, 0.29], target: [14, 3, -2], fov: 34.4 },
      phone: { position: [-0.18, 6.06, 0.5], target: [14, 3, -2], fov: 56 },
    },
    textSide: 'left',
  },
  {
    id: 'output',
    anchor: 'contact',
    position: [3, 1, 15.7],
    hotspot: [3, 1, 15.7], // the stream's last node beside the ring, so no lift
    camera: {
      desktop: { position: [6.55, 3.64, 19.93], target: [3, 1, 15.7], fov: 42 },
      phone: { position: [6.55, 3.64, 19.93], target: [3, 1, 15.7], fov: 53 },
    },
    inspect: {
      desktop: { position: [6.55, 3.64, 19.93], target: [3, 1, 15.7], fov: 36.12 },
      phone: { position: [6.55, 3.64, 19.93], target: [3, 1, 15.7], fov: 63 },
    },
    textSide: 'left',
  },
];

// Pass the left rim, cross the gap between layers, then follow the western branch.
export const TRAVELS: readonly Travel[] = [
  {
    from: 'input',
    to: 'embedding',
    via: [
      [-1.72, 2.08, 17.35],
      [-1.56, 2.42, 14.55],
      [-0.88, 2.87, 11.86],
      [-2.06, 4.31, 10.35],
      [-2.2, 4.45, 8.96],
      [-2.2, 4.45, 7.55],
      [-2.2, 4.45, 6.43],
      [-2.2, 4.45, 5.5],
      [-2.2, 4.45, 4.35],
    ],
    phoneVia: [
      [-1.54, 2.23, 20.05],
      [-1.65, 2.47, 15.86],
      [-1.18, 2.95, 12.58],
      [-2.06, 4.31, 10.35],
      [-2.2, 4.45, 8.96],
      [-2.2, 4.45, 7.55],
      [-2.2, 4.45, 6.43],
      [-2.2, 4.45, 5.5],
      [-2.2, 4.45, 4.35],
    ],
    targetVia: [
      [-1.03, 1.92, 12.15],
      [-0.7, 2.54, 9.52],
      [-1.85, 3.92, 7.25],
      [-2.25, 4.55, 4.8],
      [-2.2, 4.45, 3.96],
      [-2.2, 4.45, 2.55],
      [-2.2, 4.45, 1.43],
      [-2.2, 4.45, 0.5],
      [-2.2, 4.45, -2.15],
    ],
  },
  // Descend below the About objects before approaching the first contour.
  {
    from: 'embedding',
    to: 'loss',
    via: [
      [-1.28, 3.93, 1.44],
      [0.18, 2.91, -1.74],
      [1.44, 2.12, -4.23],
    ],
    phoneVia: [
      [-2.05, 3.77, 1.4],
      [-1.34, 2.55, -1.96],
      [-0.42, 1.48, -5.14],
    ],
    targetVia: [
      [-0.92, 2.35, -6.15],
      [0.02, 0.02, -8.64],
      [0.52, -1.7, -11.1],
    ],
  },
  { from: 'loss', to: 'tools', via: [[4.5, 8, 4]], targetVia: [[11.93, -0.19, -9.5]] }, // a rising orbit round to the constellation
  {
    from: 'tools',
    to: 'output',
    via: [
      [6, 6.8, 6],
      [11, 5, 12],
      [10, 4, 17],
    ],
    targetVia: [
      [12, 2.8, 3],
      [7, 2, 9],
      [3, 1.3, 14],
    ],
  }, // Follow the return strand around the input layers.
];

// Start at the left input neuron in scripts/blender/world/network.py.
// Each stop is a shared point. Projects supplies its own on-surface segment.
export const STREAM: readonly Vec3[] = [
  [-2.2, 4.45, 5.5],
  [-3.4, 5.9, 1.9],
  [-5.5, 6.5, -2.7],
  STOPS[1]!.position,
  [-7.5, 3.5, -6],
  [-10, 4, -9],
  [-5, 1, -13],
  [10.4, -1.5, -11.5],
  [13, 1, -8],
  STOPS[3]!.position,
  [11, 2.6, 4],
  [8, 1.5, 9],
  [4, 1.2, 12],
  STOPS[4]!.position,
];

export function keyframe(stop: Stop, phone: boolean): Keyframe {
  return phone ? stop.camera.phone : stop.camera.desktop;
}

const IDS: readonly StopId[] = ['input', 'embedding', 'loss', 'tools', 'output'];

function validate(): void {
  const fail = (what: string): never => {
    throw new Error(`stations.ts: ${what}`);
  };
  if (STOPS.length !== IDS.length) fail(`expected 5 stops, found ${STOPS.length}`);
  if (TRAVELS.length !== IDS.length - 1) fail(`expected 4 travels, found ${TRAVELS.length}`);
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
      for (const shot of ['camera', 'inspect'] as const) {
        const k = stop[shot][kind];
        finite(`${stop.id} ${kind} ${shot}`, [...k.position, ...k.target, k.fov]);
      }
    }
  }
  for (const travel of TRAVELS)
    finite(`travel ${travel.from} to ${travel.to}`, [...travel.via.flat(), ...travel.targetVia.flat()]);
  for (const point of STREAM) finite('stream', point);
}

validate();
