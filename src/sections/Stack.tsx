import { content } from '../content';

export function Stack() {
  return (
    <section id="stack" className="bg-bg-deep/70 py-(--section-pad)">
      <div className="mx-auto max-w-[76rem] px-(--gutter)">
        <h2 className="font-serif text-h2 text-text">{content.sections.stack}</h2>
        <div className="mt-8 max-w-[60ch] space-y-8">
          {content.stack.map((group) => (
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
      </div>
    </section>
  );
}
