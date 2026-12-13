// The Stack section: tools in groups.
import { content } from '@/content/profile';
import { stack } from '@/content/stack';
import { SectionShell, textSideOf } from './SectionShell';

export function Stack() {
  return (
    <SectionShell id="stack" side={textSideOf('stack')} tone="deep" heading={content.sections.stack}>
      <div className="mt-8 max-w-[60ch] space-y-8">
        {stack.map((group) => (
          <div key={group.group}>
            <h3 className="font-sans text-small text-text-secondary">{group.group}</h3>
            <ul className="mt-3 flex flex-wrap gap-2 font-sans text-small">
              {group.items.map((item) => (
                <li key={item} className="rounded-full border border-line px-3 py-1 text-text">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </SectionShell>
  );
}
