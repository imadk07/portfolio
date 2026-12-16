// Scroll thresholds: how far through a travel each change in the world happens, grouped by the stop it belongs to.
// Travel i runs from stop i to stop i + 1 (world/stations.ts), 0 at the stop before and 1 at the stop after:
// travel 0 is Input to Embedding, 1 Embedding to Loss, 2 Loss to Tools, 3 Tools to Output.
// A [from, to] pair is a smoothstep window: the change starts at `from` and is complete at `to`.

/** A smoothstep window over travel progress (or, for `branches`, over distance in stops). */
export type Window = readonly [from: number, to: number];

export const THRESHOLDS = {
  input: {
    /** Travel 0: the later stops (backdrop, models, markers) show from here, once the portrait has turned away. */
    journeyShowsAfter: 0.51,
    /** Travel 0: the glow card behind the portrait ring hides from here. */
    glowCardHidesAfter: 0.58,
    /** Travel 0: the portrait ring hides from here; it is behind the camera after the first bank. */
    ringHidesAfter: 0.63,
    /** Travel 3: the fan from the last network layer to the output fades in over this window. */
    fanFadesIn: [0.28, 0.76] as Window,
    /** Travel 3: the input network dims over this window as the camera comes back to it. */
    networkDims: [0.45, 0.86] as Window,
    /** Travel 3: the input wave replays over this window as the camera follows it back to the output. */
    waveReplays: [0.36, 0.96] as Window,
  },
  embedding: {
    /** Travel 0: the artefacts fly from their stop into the reading space over this window. */
    arrive: { desktop: [0.42, 0.68] as Window, phone: [0.68, 1] as Window },
    /** Travel 1: and fly back to their stop over this window. */
    leave: { desktop: [0.33, 0.6] as Window, phone: [0, 0.32] as Window },
    /** The tap targets show once the fly-in is more complete than this (0 to 1). */
    targetsShowAbove: 0.99,
    /** On phones they also wait until the About section's top is within this band of the viewport top (CSS px). */
    phoneTargetsTopPx: { min: -24, max: 12 },
  },
  loss: {
    /** Travel 1: the camera starts following the ball down the landscape from here, fully by the stop. */
    followFrom: 0.55,
    /** Travel 2: and has stopped following by here. */
    followUntil: 0.55,
    /** Travel 3: the landscape hides from here. */
    terrainHidesAfter: 0.46,
    /** The ring hit areas (world/stops/loss/RingTargets.tsx) show while the camera follows the descent more than this. */
    ringsShowAbove: 0.99,
  },
  tools: {
    /** Travel 2: the constellation shows from here. */
    showsAfter: 0.12,
    /** Travel 2: it flies into the reading space over this window. */
    arrive: [0.46, 0.95] as Window,
    /** Travel 3: and back to its stop over this window. */
    leave: [0.06, 0.5] as Window,
    /** Travel 3: it hides from here. */
    hidesAfter: 0.78,
    /** The logo buttons and orbit captions show once the fly-in is more complete than this (0 to 1). */
    controlsShowAbove: 0.97,
    /** On phones they also wait until the Stack section's top is within this distance of the viewport top (CSS px). */
    phoneControlsTopPx: 80,
    /** Phones show one orbit at a time once the fly-in is more complete than this. */
    singleOrbitAbove: 0.5,
    /** A Stack zoom holds while the fly-in is more complete than this; scrolling further away pulls back. */
    zoomHoldsAbove: 0.97,
  },
  output: {
    /** Travel 3: the camera widens to fit the link branches and frames the piece off-axis over this window. */
    cameraArrives: [0.56, 1] as Window,
    /** Travel 3: the Contact piece arrives over this window: its crest lights up, and near the end the links follow. */
    pieceArrives: [0.43, 0.97] as Window,
    /** The Contact links sit over their 3D icons (`data-output`) once the arrival is more complete than this. */
    linksFollowAbove: 0.98,
  },
  branches: {
    /** The lines from a stop to its objects fade out over this distance from the stop, in stops (About and Stack). */
    fade: [0.18, 0.68] as Window,
  },
} as const;
