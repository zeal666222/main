import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Price } from '@/lib/currency';
import { getServiceImage } from '@/lib/service-images';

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

export default function ServiceCard({ service, featured = false, index = 0, images }) {
  const isFree = Number(service.priceInr || 0) === 0 && Number(service.priceUsd || 0) === 0;
  const image =
    images?.[service.id] ||
    service.image ||
    getServiceImage(service.id, service.pageSlug);

  return (
    <article className={`service-card ${featured ? 'featured' : ''} ${isFree ? 'service-free' : ''}`}>
      {image?.src ? (
        <div className="service-card-media">
          <picture>
            <source srcSet={image.src} type="image/webp" />
            <img
              src={image.src}
              alt={image.alt || service.title}
              loading="lazy"
              decoding="async"
              width="1200"
              height="900"
            />
          </picture>
        </div>
      ) : null}
      {isFree && (
        <span className="badge badge-green" style={{ marginBottom: '0.8rem' }}>
          <Sparkles size={12} aria-hidden="true" /> Free
        </span>
      )}
      {!isFree && (
        <span className="badge" style={{ marginBottom: '0.8rem' }}>
          {featured ? <Sparkles size={13} aria-hidden="true" /> : null}
          {categoryLabels[service.category] || 'Consultation'} · {disciplineLabels[service.discipline] || 'Vedic'}
        </span>
      )}
      <h3>{service.title}</h3>
      <p>{service.shortDesc}</p>
      <div className="service-footer">
        <span className="price">
          {isFree ? 'Free' : <Price inr={service.priceInr} usd={service.priceUsd} />}
          {service.durationMins && !isFree ? <small> · {service.durationMins} min</small> : null}
        </span>
        <Link
          className={`btn ${isFree ? 'btn-secondary' : 'btn-primary'} btn-sm`}
          href={`/book-consultation?service=${encodeURIComponent(service.title)}`}
        >
          {isFree ? 'Try Free' : 'Select &amp; Book'} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      {index < 3 ? <span className="service-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span> : null}
    </article>
  );
}
