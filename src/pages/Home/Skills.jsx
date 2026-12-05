import SectionHeading from '../../components/ui/SectionHeading'
import Badge from '../../components/ui/Badge'
import Reveal from '../../components/ui/Reveal'
import { site } from '../../config/site'

export default function Skills() {
  return (
    <section id="skills" className="section container" aria-labelledby="skills-title">
      <SectionHeading
        id="skills-title"
        title="Technical skills"
        description="The tools I use to build and ship this site and my other projects."
      />
      <Reveal as="dl" className="stack-list">
        {site.stack.map((g) => (
          <div key={g.group} className="stack-row">
            <dt>{g.group}</dt>
            <dd>
              <ul className="badge-list">
                {g.items.map((item) => (
                  <li key={item}>
                    <Badge>{item}</Badge>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </Reveal>
    </section>
  )
}
