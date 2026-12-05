import Hero from './Hero'
import About from './About'
import Experience from './Experience'
import Skills from './Skills'
import FeaturedProjects from './FeaturedProjects'
import Philosophy from './Philosophy'
import ContactCta from './ContactCta'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export default function Home() {
  useDocumentTitle()
  return (
    <>
      <Hero />
      <About />
      <Experience />
      <Skills />
      <FeaturedProjects />
      <Philosophy />
      <ContactCta />
    </>
  )
}