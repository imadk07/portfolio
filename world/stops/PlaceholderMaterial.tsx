// The one grey material every placeholder shares, lit by the studio environment.
import { PLACEHOLDER_GREY } from '../palette';

/** Material roughness for the placeholders (high, so the grey reads as matte). */
const ROUGHNESS = 0.85;

export function PlaceholderMaterial({
  wireframe = false,
  color = PLACEHOLDER_GREY,
}: {
  wireframe?: boolean;
  color?: string;
}) {
  return <meshStandardMaterial color={color} roughness={ROUGHNESS} wireframe={wireframe} />;
}
