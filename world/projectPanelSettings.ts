// Settings for a project's case study panel over the world (world/ProjectPanel.tsx): the close-up of the project's
// ring on the loss landscape (world/stops/loss/rings.ts), and when the render pauses behind the panel.

export const PROJECT_PANEL = {
  shot: {
    /**
     * From the ring to the camera, in metres (x east, y up, z south): above and in front of the ring, along about the
     * same line as the scroll camera's view of the ball (world/stations.ts, the loss stop) but nearer.
     */
    offset: [1.2, 3.4, 5.2] as const,
    /** The close-up's vertical field of view, in degrees. */
    fov: 36,
    /**
     * The ring sits in the middle of the part of the viewport the panel leaves free, when that part is at least this
     * share of the width; otherwise (phones, where the panel covers the width) in the middle of the viewport.
     */
    leastFree: 0.3,
  },
  /**
   * How long after opening (ms) the render pauses: by then the camera's fly has settled (its damping is 99% done in
   * about 1.2 s) and the panel has slid in (--dur-reveal, 600 ms). A resize while open renders again for as long.
   */
  pauseAfterMs: 1500,
} as const;
