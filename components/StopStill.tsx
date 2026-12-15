// Static equivalent of a stop, including when the visitor disables motion mid-session.
import { STOPS } from '@/world/stations';
export function StopStill({ anchor }: { anchor: string }) {
  const stop = STOPS.find((item) => item.anchor === anchor);
  if (!stop) return null;
  const path = '/stills/' + stop.id;
  return (
    <picture className="stop-still">
      <source media="(max-width:767px)" srcSet={path + '-phone.jpg'} />
      <img alt="" loading="lazy" src={path + '-desktop.jpg'} className="size-full object-cover" />
    </picture>
  );
}
