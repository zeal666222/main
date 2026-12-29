export default function SectionHeader({
  eyebrow,
  title,
  text,
  align = 'center',
  id
}) {
  return (
    <div className={`section-header ${align === 'left' ? 'section-header-left' : ''}`} id={id}>
      {eyebrow && <span className="eyebrow ${align === 'left' ? '' : 'center'}">{eyebrow}</span>}
      <h2 className="display">{title}</h2>
      {text && <p className="lead" style={{ marginInline: align === 'left' ? 0 : 'auto' }}>{text}</p>}
    </div>
  );
}