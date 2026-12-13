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
  targetVia: readonly Vec3[];
}

// Phone keyframes are the desktop position moved 1.25 times further from the target, with fov plus 6 (computed, rounded to 2 decimals).
export const STOPS: readonly Stop[] = [
  {
    id: 'input',
    anchor: 'hero',
    position: [0, 1, 14],
    hotspot: [0, 3.5, 14], // position plus 2.5 in y
    camera: {
      desktop: { position: [0, 1.4, 18.5], target: [0, 1, 9], fov: 35 },
      phone: { position: [0, 1.5, 20.88], target: [0, 1, 9], fov: 41 },
    },
    textSide: 'left',
  },
  {
    id: 'embedding',
    anchor: 'about',
    position: [-13, 2, 4],
    hotspot: [-13, 4.5, 4],
    camera: {
      desktop: { position: [-7.5, 3, 8.5], target: [-13, 2, 3], fov: 40 },
      phone: { position: [-6.13, 3.25, 9.88], target: [-13, 2, 3], fov: 46 },
    },
    textSide: 'right',
  },
  {
    id: 'traces',
    anchor: 'projects',
    position: [-10, 5, -10],
    hotspot: [-10, 7.5, -10],
    camera: {
      desktop: { position: [-3.5, 7, -4.5], target: [-10, 5, -10], fov: 35 },
      phone: { position: [-1.88, 7.5, -3.13], target: [-10, 5, -10], fov: 41 },
    },
    textSide: 'left',
  },
  {
    id: 'loss',
    anchor: 'loss-landscape',
    position: [4, -3, -13],
    hotspot: [4, -0.5, -13],
    camera: {
      desktop: { position: [0.5, -1.2, -6.5], target: [5, -3, -14], fov: 32 },
      phone: { position: [-0.63, -0.75, -4.63], target: [5, -3, -14], fov: 38 },
    },
    textSide: 'right',
  },
  {
    id: 'tools',
    anchor: 'stack',
    position: [14, 3, -2],
    hotspot: [14, 5.5, -2],
    camera: {
      desktop: { position: [8.5, 3.6, 2.5], target: [14, 3, -2], fov: 40 },
      phone: { position: [7.13, 3.75, 3.63], target: [14, 3, -2], fov: 46 },
    },
    textSide: 'left',
  },
  {
    id: 'output',
    anchor: 'contact',
    position: [3, 1, 13],
    hotspot: [3, 1, 13], // the stream's last node beside the ring, so no lift
    camera: {
      desktop: { position: [2, 28, 30], target: [0, 0, -1], fov: 50 },
      phone: { position: [2.5, 35, 37.75], target: [0, 0, -1], fov: 56 },
    },
    textSide: 'left',
  },
];

// Each travel's target waypoint is the midpoint of the two stops' camera targets.
export const TRAVELS: readonly Travel[] = [
  { from: 'input', to: 'embedding', via: [[-4, 4, 10]], targetVia: [[-6.5, 1.5, 6]] }, // rising over the ring, banking left
  { from: 'embedding', to: 'traces', via: [[-11, 9, -1]], targetVia: [[-11.5, 3.5, -3.5]] }, // a crane up through the clusters
  { from: 'traces', to: 'loss', via: [[-3, 1, -10]], targetVia: [[-2.5, 1, -12]] }, // a dive along a track
  { from: 'loss', to: 'tools', via: [[10, 2, -9]], targetVia: [[9.5, 0, -8]] }, // a rising orbit
  { from: 'tools', to: 'output', via: [[12, 14, 14]], targetVia: [[7, 1.5, -1.5]] }, // a pull back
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
