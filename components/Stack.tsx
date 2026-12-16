'use client';
// The Stack section: the tools as plain text, plus the controls (group pager, tool buttons, and the hidden logo
// buttons and orbit captions the 3D constellation places over itself) that select a group or a tool, and zoom the
// 3D to a group's orbit (`data-zoom`, world/stops/tools/zoom.ts).
import { useRef, useState, type MouseEvent } from 'react';
import { content } from '@/content/profile';
import { stack, tools, stackLabels, type StackItem } from '@/content/stack';
import { zoomHolds } from '@/world/stops/tools/presence';
import { SectionShell, textSideOf } from './SectionShell';
import { useStackZoom } from './useStackZoom';

/** A click from Enter or Space (no pointer press) cuts the camera rather than flying it. */
const byKey = (event: MouseEvent) => event.detail === 0;

export function Stack() {
  const [group, setGroup] = useState(0);
  const [selected, setSelected] = useState<StackItem | null>(null);
  const [hover, setHover] = useState<StackItem | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useStackZoom(panel);
  const active = hover ?? selected;
  function switchGroup(i: number) {
    setGroup((i + stack.length) % stack.length);
    setHover(null);
    setSelected(null);
  }
  // A group button zooms to its group; the zoomed group's button pulls back. The pager keeps a zoom on the new group.
  function openGroup(i: number, event: MouseEvent) {
    const on = !(zoom.on && i === group) && zoomHolds();
    switchGroup(i);
    setZoom({ on, cut: byKey(event) });
  }
  function page(step: number, event: MouseEvent) {
    switchGroup(group + step);
    setZoom({ on: zoom.on, cut: byKey(event) });
  }
  function choose(item: StackItem, i: number) {
    setGroup(i);
    setHover(null);
    setSelected(item);
  }
  const preview = (name: StackItem) => ({
    onMouseEnter: () => setHover(name),
    onMouseLeave: () => setHover(null),
    onFocus: () => setHover(name),
    onBlur: () => setHover(null),
  });
  return (
    <SectionShell
      id="stack"
      side={textSideOf('stack')}
      tone="deep"
      heading={content.sections.stack}
      caption={content.captions.stack}
    >
      <div className="stack-static mt-8 space-y-6">
        {stack.map((g) => (
          <div key={g.group}>
            <h3 className="text-text-secondary">{g.group}</h3>
            <p className="text-body">{g.items.join(' · ')}</p>
          </div>
        ))}
      </div>
      <div
        ref={panel}
        className="stack-controls"
        data-group={group}
        data-zoom={zoom.on ? group : ''}
        data-zoom-cut={zoom.cut}
        data-tool={active ? tools[active] : ''}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setSelected(null);
            setHover(null);
          }
        }}
      >
        <div className="stack-pager">
          <button type="button" aria-label={stackLabels.previous} onClick={(e) => page(-1, e)}>
            ←
          </button>
          <span>{stack[group]!.group}</span>
          <button type="button" aria-label={stackLabels.next} onClick={(e) => page(1, e)}>
            →
          </button>
        </div>
        {stack.map((g, i) => (
          <div key={g.group} className="stack-row" data-current={group === i}>
            <button
              type="button"
              className="stack-heading"
              aria-expanded={i === group}
              onClick={(e) => openGroup(i, e)}
            >
              <span>{g.group}</span>
              <span aria-hidden="true">{group === i ? '−' : '+'}</span>
            </button>
            {i === group && (
              <div className="stack-items">
                {g.items.map((item) => (
                  <button
                    key={item}
                    type="button"
                    {...preview(item)}
                    aria-pressed={selected === item}
                    data-hot={active === item || undefined}
                    onClick={() => choose(item, i)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        <div className="stack-targets" aria-hidden="true">
          {stack.map((g, i) => (
            <span className="orbit-label" key={g.group} data-label={i}>
              {g.group}
            </span>
          ))}
          {stack.flatMap((g, i) =>
            g.items.map((item) => (
              <button
                key={item}
                type="button"
                tabIndex={-1}
                data-mark={tools[item]}
                {...preview(item)}
                onClick={() => choose(item, i)}
              >
                {active === item && <span>{item}</span>}
              </button>
            )),
          )}
        </div>
      </div>
    </SectionShell>
  );
}
