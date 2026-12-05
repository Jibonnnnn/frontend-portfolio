export default function SectionHeading({ id, title, description, as: Tag = 'h2', children }) {
  return (
    <div className="section-heading">
      <div>
        <Tag id={id} className="section-title">
          {title}
        </Tag>
        {description && <p className="section-desc">{description}</p>}
      </div>
      {children}
    </div>
  )
}
