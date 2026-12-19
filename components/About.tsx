// The About section: the introduction and the four topics from content/profile.ts (Experience also lists the
// disciplines from content/disciplines.json), plus the hidden tap targets the 3D artefacts place over themselves.
import { content } from '@/content/profile';
import skills from '@/content/disciplines.json';
import { SectionShell, textSideOf } from './SectionShell';

export function About() {
  return (
    <SectionShell
      id="about"
      side={textSideOf('about')}
      heading={content.sections.about}
      caption={content.captions.about}
    >
      <div className="mt-8 max-w-[60ch] space-y-4 text-body text-text">
        <p className="about-intro">{content.introduction}</p>
        <div className="about-topics">
          {content.about.map(({ title, paragraphs, ...topic }) => (
            <details name="about-topic" key={title}>
              <summary>{title}</summary>
              {paragraphs.map((text) => (
                <p key={text}>{text}</p>
              ))}
              {'disciplines' in topic && (
                <div className="disciplines">
                  {skills.map((skill) => (
                    <details key={skill.name} name="discipline">
                      <summary>
                        {skill.mark} · {skill.name}
                      </summary>
                      <p>
                        <strong>{skill.question}</strong>
                      </p>
                      <p>{skill.detail}</p>
                    </details>
                  ))}
                </div>
              )}
            </details>
          ))}
        </div>
        <div className="cluster-targets">
          {content.about.map(({ title }) => (
            <button key={title} type="button" tabIndex={-1} aria-hidden="true">
              <span>{title}</span>
            </button>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
