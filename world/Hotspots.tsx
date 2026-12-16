// Project the world markers into the DOM so taps work over the background canvas.
import { Html } from '@react-three/drei';
import { STOPS } from './stations';
import { content } from '@/content/profile';
import { scrollState } from './camera/scrollState';
import { jumpTo } from './camera/jump';
export function Hotspots({ select }: { select: (index: number) => void }) {
  return (
    <>
      {STOPS.map(({ id, hotspot }, i) => (
        <Html
          key={id}
          position={hotspot}
          center
          portal={{ current: document.getElementById('markers')! }}
          zIndexRange={[20, 10]}
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label={content.stops[id]}
            onClick={() => (scrollState.station === i && !scrollState.travel ? select(i) : jumpTo(i))}
            data-stop={id}
            className="world-marker pointer-events-auto grid size-11 cursor-pointer place-items-center rounded-full text-text-secondary hover:text-signal"
          >
            <span className="size-4 rounded-full border-2 border-current shadow-[0_0_10px_currentColor]" />
          </button>
        </Html>
      ))}
    </>
  );
}
