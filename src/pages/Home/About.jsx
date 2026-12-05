import SectionHeading from '../../components/ui/SectionHeading'
import Reveal from '../../components/ui/Reveal'
import { site } from '../../config/site'

export default function About() {
  return (
    <section id="about" className="section container" aria-labelledby="about-title">
      <SectionHeading id="about-title" title="About me" />
      <div className="about-grid">
        <Reveal className="prose">
          {site.about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </Reveal>
        <Reveal as="dl" className="facts" delay={80}>
          {site.about.facts.map((f) => (
            <div key={f.label} className="fact">
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
