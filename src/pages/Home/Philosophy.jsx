import SectionHeading from '../../components/ui/SectionHeading'
import Reveal from '../../components/ui/Reveal'
import { site } from '../../config/site'

export default function Philosophy() {
  return (
    <section id="philosophy" className="section container" aria-labelledby="philosophy-title">
      <div className="philosophy">
        <SectionHeading id="philosophy-title" title="How I build" />
        <Reveal as="ul" className="principles">
          {site.philosophy.map((p) => (
            <li key={p.title} className="principle">
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
