// Settings for the Stack zoom (wide layouts only; phones already show one orbit at a time): the close-up shot of one
// orbit, how far the other orbits dim, how high the chosen orbit's logos lift, and the highlight on a logo whose tool name is hovered or focused (world/stops/tools/zoom.ts).
// Lengths in orbit units are the constellation's own (tools.glb, before it is scaled to the viewport).

export const STACK_ZOOM = {
  shot: {
    /**
     * The framed width of an orbit: a multiple of its outer radius (world/stops/tools/setup.ts `paths`), but at least
     * `least` orbit units, so the one-logo Deep learning orbit is not blown up.
     */
    span: { radii: 2.3, least: 3.8 },
    /** The share of the viewport width the framed orbit fills, beside the text column. */
    width: 0.4,
    /** The share of the viewport height it may fill at most (wide, short windows). */
    height: 0.62,
    /** Where the orbit's centre sits, in normalised screen x (-1 left, 1 right): clear of the text column. */
    screenX: 0.4,
    /** Aim this far below the orbit's origin, in orbit units: the centre of the Blender close-up renders. */
    drop: 0.14,
  },
  /** How bright the other orbits stay while one is zoomed (1 is unchanged). */
  dim: 0.22,
  /** How far the zoomed orbit's logos lift, in orbit units: up, and out toward the camera. */
  lift: { up: 0.16, out: 0.42 },
  /** Damping rate for the dim, the lift, the highlight and the hand-back to the scroll (higher settles faster). */
  ease: 4,
  /** How strongly a highlighted logo glows in TOOL_HIGHLIGHT (world/palette.ts), added to its lit colour. */
  glow: 0.32,
  /** A highlighted logo's scale, relative to its rest size. */
  grow: 1.19,
  /** Below this the hand-back is complete and the constellation follows the camera again. */
  settled: 0.001,
} as const;
