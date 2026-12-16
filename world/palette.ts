// Colours the world uses. Some mirror styles/theme.css (the canvas cannot read CSS variables per frame); the rest are
// the world's own: the light blue of its lines and dots, and the accents on the stop models.

/** `--color-text-secondary`, for the data stream. */
export const STREAM_COLOUR = '#cabdc4';

/** The lines from a stop's centre to its objects (About artefacts, Stack orbits). */
export const BRANCH_LINE = '#94baff';
/** The fan from the input network's last layer to the Output stop. */
export const OUTPUT_FAN = '#96baff';
/** The Contact piece's wires out to its link icons (a number, as LineBasicMaterial takes it). */
export const CONTACT_WIRE = 0xa4caff;
/** The signal dots that run along the Contact piece's wires. */
export const CONTACT_DOTS = '#d7eaff';
/** The Stack stop's particle trails, one colour per orbit in orbit order (numbers, split into RGB per frame). */
export const TOOL_TRAILS: readonly number[] = [0x77bdff, 0x6cffe4, 0xffc47a, 0xcf8aff, 0xff4979];
/** `--color-link`, the glow on a Stack logo whose tool name is hovered or focused (as the name turns this colour). */
export const TOOL_HIGHLIGHT = '#f95988';

/** The emblem over the rolling ball at each project checkpoint. */
export const LOSS_EMBLEM = '#ff466f';
/** The rolling ball's chrome. */
export const LOSS_BALL = '#dbe4ff';
/** The glowing ring round the rolling ball. */
export const LOSS_BALL_RING = '#ff396a';

/** The hero core's glass tint, on the Medium and High levels. */
export const HERO_GLASS = '#f4f1ff';
/** The hero core's shell on the Low level, which has no glass: a lit metal and its faint glow. */
export const HERO_SHELL_LOW = { color: '#bbc6ff', emissive: '#333459' } as const;
