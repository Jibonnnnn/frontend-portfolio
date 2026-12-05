import Button from '../../components/ui/Button'
import Icon from '../../components/ui/Icon'
import ApiStatus from '../../components/common/ApiStatus'
import HeroConsole from './HeroConsole'
import { useProfile } from '../../hooks/useProfile'
import { site } from '../../config/site'

export default function Hero() {
  const { keywordA, keywordB, description } = site.hero
  const { profile } = useProfile()

  const name = profile?.name?.trim() || site.name
  const photoUrl = profile?.photoUrl || ''

  return (
    <section className="hero container" aria-labelledby="hero-title">
      <div className="hero-copy">
        {photoUrl && <img className="hero-avatar" src={photoUrl} alt={`Portrait of ${name}`} width="220" height="220" decoding="async" />}
        <ApiStatus />
        <h1 id="hero-title" className="hero-title">
          <span className="hero-name">
            {name}
            <span className="brand-dot">.</span>
          </span>
          <span className="hero-tagline">
            {site.role} building web apps from the <span className="grad-text">{keywordA}</span> to the{' '}
            <span className="grad-text">{keywordB}</span>.
          </span>
        </h1>
        <p className="hero-desc">{description}</p>
        <div className="hero-actions">
          <Button to="/projects" size="lg" icon="arrow">
            View my projects
          </Button>
          <Button to="/contact" variant="secondary" size="lg">
            Contact me
          </Button>
        </div>
      </div>

      <div className="hero-visual">
        <span className="hero-ring" aria-hidden="true" />
        <HeroConsole />
      </div>

      <a href="#about" className="scroll-cue">
        <span>About me</span>
        <Icon name="arrow" size={16} className="scroll-cue-icon" />
      </a>
    </section>
  )
}
