import Button from '../../components/ui/Button'
import Reveal from '../../components/ui/Reveal'
import { site } from '../../config/site'

export default function ContactCta() {
  return (
    <section className="section container" aria-labelledby="cta-title">
      <Reveal className="cta">
        <h2 id="cta-title" className="cta-title">
          Have a project or an opportunity in mind?
        </h2>
        <p className="cta-text">Send a message and I’ll read it as soon as I can.</p>
        <div className="cta-actions">
          <Button to="/contact" size="lg" icon="arrow">
            Contact me
          </Button>
          {site.github && (
            <Button href={site.github} variant="secondary" size="lg" icon="github">
              GitHub
            </Button>
          )}
        </div>
      </Reveal>
    </section>
  )
}
