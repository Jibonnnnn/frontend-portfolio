import SectionHeading from '../../components/ui/SectionHeading'
import Button from '../../components/ui/Button'
import Reveal from '../../components/ui/Reveal'
import ProjectsView from '../../components/common/ProjectsView'

export default function FeaturedProjects() {
  return (
    <section id="featured" className="section container" aria-labelledby="featured-title">
      <SectionHeading
        id="featured-title"
        title="Featured projects"
        description="Loaded live from my backend."
      >
        <Button to="/projects" variant="ghost" icon="arrow">
          All projects
        </Button>
      </SectionHeading>
      <Reveal>
        <ProjectsView limit={3} featured />
      </Reveal>
    </section>
  )
}
