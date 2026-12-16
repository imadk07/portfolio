// Static equivalent of a stop, including when the visitor disables motion mid-session.
import { STOPS } from '@/world/stations';

/** `priority` is for the Hero's still only: it is above the fold and likely the largest paint, so it loads first. */
export function StopStill({ anchor, priority = false }: { anchor: string; priority?: boolean }) {
  const stop = STOPS.find((item) => item.anchor === anchor);
  if (!stop) return null;
  const path = '/stills/' + stop.id;
  return (
    <picture className="stop-still">
      <source media="(max-width:767px)" srcSet={path + '-phone.jpg'} />
      <img
        alt=""
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        src={path + '-desktop.jpg'}
        className="size-full object-cover"
      />
    </picture>
  );
}
