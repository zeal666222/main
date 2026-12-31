'use client';

import Link from 'next/link';
import { ArrowRight, CalendarClock, Check, Sparkles } from 'lucide-react';
import { Price, useCurrency } from '@/lib/currency';
import { useSiteData } from '@/lib/site-data';
import { getServiceImage } from '@/lib/service-images';

export default function PackagesPricing() {
  const { services, serviceImages } = useSiteData();
  const active = (services || []).filter((service) => service.isActive !== false);
  const individual = active.filter((service) => service.category === 'individual');
  const business = active.filter((service) => service.category === 'business');
  const { currency, setCurrency } = useCurrency();

  const cards = (items) =>
    items.map((service, index) => {
      const image = serviceImages?.[service.id] || service.image || getServiceImage(service.id, service.pageSlug);
      return (
      <article className="service-card" key={service.id || service.title} style={{ display: 'flex', flexDirection: 'column' }}>
        {service.isFeatured && <span className="badge badge-gold">Most Requested</span>}
        {image?.src ? (
          <div className="service-card-media" style={{ marginTop: service.isFeatured ? '0.7rem' : 0 }}>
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
        ) : (
          <span className="service-icon" style={{ marginTop: service.isFeatured ? '0.9rem' : 0 }}>
            <Sparkles size={20} aria-hidden="true" />
          </span>
        )}
        <h3 style={{ marginTop: '0.9rem' }}>{service.title}</h3>
        <p className="small muted" style={{ flex: 1 }}>{service.shortDesc}</p>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem', marginTop: '1rem' }}>
          <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', color: 'var(--maroon)' }}>
            <Price inr={service.priceInr} usd={service.priceUsd} />
          </strong>
          <span className="tiny muted">{service.durationMins} min</span>
        </div>
        <Link
          className="btn btn-primary btn-block"
          href={`/book-consultation?service=${encodeURIComponent(service.title)}`}
          style={{ marginTop: '1.2rem' }}
        >
          Book This Service <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </article>
      );
    });

  return (
    <>
      <section className="hero" style={{ paddingBottom: '3rem' }}>
        <div className="container">
          <span className="badge badge-gold"><Sparkles size={14} aria-hidden="true" /> Transparent Pricing · INR &amp; USD</span>
          <h1 className="display" style={{ marginTop: '1rem' }}>Packages &amp; <em>Pricing</em></h1>
          <p className="lead">
            Choose a single consultation or a focused business session. Every price includes the
            chart review, plain-language guidance and a written follow-up summary. Online sessions
            are available for India and international clients.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', marginTop: '1.4rem' }}>
            <Link className="btn btn-primary btn-lg" href="/book-consultation">Book a Consultation <ArrowRight size={19} aria-hidden="true" /></Link>
            <Link className="btn btn-secondary btn-lg" href="/contact">Ask a Question</Link>
          </div>
          <div className="hero-proof" style={{ marginTop: '1.5rem' }}>
            <span><strong>Direct</strong> WhatsApp confirmation</span>
            <span><strong>Written</strong> follow-up summary</span>
            <span><strong>Flexible</strong> IST / UK / US / UAE slots</span>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '0' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1.4rem' }}>
            <div>
              <span className="eyebrow">Individual Sessions</span>
              <h2 className="display" style={{ fontSize: 'clamp(1.6rem, 1.2rem + 1.4vw, 2.4rem)' }}>For personal questions</h2>
            </div>
            <div className="currency-switch" role="group" aria-label="Currency">
              <button type="button" className={currency === 'INR' ? 'active' : ''} onClick={() => setCurrency('INR')}>INR</button>
              <button type="button" className={currency === 'USD' ? 'active' : ''} onClick={() => setCurrency('USD')}>USD</button>
            </div>
          </div>
          <div className="card-grid">{cards(individual)}</div>
        </div>
      </section>

      <section className="section section-paper">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1.4rem' }}>
            <div>
              <span className="eyebrow">Business &amp; Founder Sessions</span>
              <h2 className="display" style={{ fontSize: 'clamp(1.6rem, 1.2rem + 1.4vw, 2.4rem)' }}>For enterprises and founders</h2>
            </div>
            <Link className="btn btn-secondary btn-sm" href="/book-consultation?service=Business%20%26%20Founder%20Astrology">Business Booking</Link>
          </div>
          <div className="card-grid">{cards(business)}</div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow center">Good to Know</span>
            <h2 className="display">Simple, <em>predictable</em> pricing</h2>
          </div>
          <div className="grid grid-3">
            <div className="kpi-card">
              <span className="label">What&apos;s Included</span>
              <p style={{ margin: '0.7rem 0 0' }}>Chart review, interpretation, practical timing/remedies and a written follow-up summary for every paid session.</p>
            </div>
            <div className="kpi-card">
              <span className="label">Scheduling</span>
              <p style={{ margin: '0.7rem 0 0' }}>Choose a slot during booking. The team confirms by WhatsApp/email and shares the join details.</p>
            </div>
            <div className="kpi-card">
              <span className="label">Changes &amp; Refunds</span>
              <p style={{ margin: '0.7rem 0 0' }}>Reschedule at least 24 hours before the session. See the contact page for the full cancellation policy.</p>
            </div>
          </div>

          <div className="panel panel-cream" style={{ marginTop: '2rem', padding: '1.4rem' }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--gold)' }}><Check size={20} aria-hidden="true" /></span>
              <div style={{ flex: 1, minWidth: '260px' }}>
                <h3 style={{ margin: 0 }}>Need a bundle or a business package?</h3>
                <p className="small muted" style={{ margin: '0.5rem 0 0' }}>
                  Corporate sessions, founder workshops, muhurat bundles and custom research presentations can be
                  quoted directly. Message the team with the number of participants and preferred dates.
                </p>
                <Link className="btn btn-secondary btn-sm" href="/contact" style={{ marginTop: '0.8rem' }}>Request a Custom Quote</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-maroon">
        <div className="container center">
          <h2 className="display">Ready to choose your <em>session</em>?</h2>
          <p className="lead" style={{ marginInline: 'auto' }}>
            Share your birth details and the question you want to examine. The team will confirm the
            right package, slot and payment options.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <Link className="btn btn-gold btn-lg" href="/book-consultation">Book a Consultation <CalendarClock size={19} aria-hidden="true" /></Link>
            <Link className="btn btn-secondary btn-lg" href="/tools-numerology">Try the Free Numerology Tool</Link>
          </div>
        </div>
      </section>
    </>
  );
}