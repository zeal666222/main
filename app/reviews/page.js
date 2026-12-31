import Link from 'next/link';
import { ArrowRight, CheckCircle2, ExternalLink, MapPin, Star } from 'lucide-react';
import GoogleReviewsWidget from '@/components/GoogleReviewsWidget';

export const metadata = {
  title: '97 Real Google Reviews | Karmic Ascension',
  description:
    'Read 97 real, verified Google Business Profile reviews for Astro Neelabh Shivam Ji at Karmic Ascension, Prayagraj — fetched live from Google.',
  alternates: { canonical: '/reviews' }
};

export default function ReviewsPage() {
  return (
    <>
      <section className="hero" style={{ paddingBottom: '3rem' }}>
        <div className="container">
          <span className="badge badge-gold"><Star size={14} aria-hidden="true" /> Google Business Profile · Live</span>
          <h1 className="display" style={{ marginTop: '1rem' }}>Real Client <em>Reviews</em></h1>
          <p className="lead">
            These are the <strong>97 genuine reviews</strong> left by real clients on Google Business Profile
            for Astro Neelabh Shivam Ji in Prayagraj. The widget below fetches them live directly from Google —
            no curated quotes, no fabricated testimonials.
          </p>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', marginTop: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--gold)' }}>
              {Array.from({ length: 5 }).map((_, index) => <Star key={index} size={20} fill="currentColor" />)}
            </div>
            <strong style={{ color: 'var(--maroon)' }}>97 verified Google reviews</strong>
            <span className="muted small">· Live from Google Business Profile</span>
          </div>
          <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', marginTop: '1.2rem' }}>
            <Link className="btn btn-primary btn-lg" href="/book-consultation">Book a Consultation <ArrowRight size={19} aria-hidden="true" /></Link>
            <a
              className="btn btn-secondary btn-lg"
              href="https://www.google.com/maps/search/?api=1&query=Karmic+Ascension+Astro+Neelabh+Shivam+Ji+Prayagraj"
              target="_blank"
              rel="noreferrer"
            >
              View on Google Maps <ExternalLink size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="section gbp-reviews-section" style={{ paddingTop: '0' }}>
        <div className="container-wide">
          <div className="section-header">
            <span className="eyebrow center">Live Google Reviews</span>
            <h2 className="display">All 97 voices, <em>straight from Google</em></h2>
            <p className="muted">Updates automatically as new reviews are published on the business profile.</p>
          </div>
          <GoogleReviewsWidget minHeight={680} />
        </div>
      </section>

      <section className="section section-maroon">
        <div className="container center">
          <span className="badge badge-gold"><CheckCircle2 size={14} aria-hidden="true" /> Prayagraj · Online Worldwide</span>
          <h2 className="display" style={{ marginTop: '1rem' }}>Ready for your own <em>clear answer</em>?</h2>
          <p className="lead" style={{ marginInline: 'auto' }}>
            Every consultation is read individually by Astro Neelabh Shivam Ji — calm, classical and
            completely free of fear-based predictions.
          </p>
          <p className="small" style={{ color: '#f0ddcf', marginTop: '0.8rem' }}>
            <MapPin size={14} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: '0.35rem' }} />
            Prayagraj, Uttar Pradesh, India · Video &amp; voice sessions across all time zones
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <Link className="btn btn-gold btn-lg" href="/book-consultation">Book a Consultation</Link>
            <Link className="btn btn-secondary btn-lg" href="/contact">Contact the Team</Link>
          </div>
        </div>
      </section>
    </>
  );
}
