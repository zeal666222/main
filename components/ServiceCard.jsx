import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Price } from '@/lib/currency';

const categoryLabels = {
  individual: 'Individual',
  business: 'Business'
};

const disciplineLabels = {
  astrology: 'Vedic Astrology',
  numerology: 'Numerology',
  both: 'Astrology + Numerology',
  vastu: 'Vastu'
};

export default function ServiceCard({ service, featured = false, index = 0 }) {
  return (
    <article className={`service-card ${featured ? 'featured' : ''}`}>
      <span className="badge" style={{ marginBottom: '0.8rem' }}>
        {featured ? <Sparkles size={13} aria-hidden="true" /> : null}
        {categoryLabels[service.category] || 'Consultation'} · {disciplineLabels[service.discipline] || 'Vedic'}
      </span>
      <h3>{service.title}</h3>
      <p>{service.shortDesc}</p>
      <div className="service-footer">
        <span className="price">
          <Price inr={service.priceInr} usd={service.priceUsd} />
          {service.durationMins ? <small> · {service.durationMins} min</small> : null}
        </span>
        <Link
          className="btn btn-primary btn-sm"
          href={`/book-consultation?service=${encodeURIComponent(service.title)}`}
        >
          Select &amp; Book <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      {index < 3 ? <span className="service-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span> : null}
    </article>
  );
}