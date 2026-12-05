import SectionHeading from '../../components/ui/SectionHeading'
import { useExperience } from '../../hooks/useExperience'
import { formatMonth } from '../../utils/dates'

export default function Experience() {
  const { status, items } = useExperience()

  // This is supporting content: don't reserve a section when there is nothing to show.
  if (status !== 'success' || items.length === 0) return null

  return (
    <section id="experience" className="section container" aria-labelledby="experience-title">
      <SectionHeading
        id="experience-title"
        title="Experience"
        description="Work, study and the things I’ve shipped along the way."
      />
      <ol className="timeline">
        {items.map((item) => (
          <li className="timeline-item" key={item.id}>
            <p className="timeline-dates">
              <time dateTime={item.startDate}>{formatMonth(item.startDate)}</time>
              <span aria-hidden="true">–</span>
              {item.endDate ? <time dateTime={item.endDate}>{formatMonth(item.endDate)}</time> : <span>Present</span>}
            </p>
            <div className="timeline-body">
              <h3>{item.title}</h3>
              <p className="timeline-org">{item.organization}</p>
              {item.description && <p className="timeline-text">{item.description}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
