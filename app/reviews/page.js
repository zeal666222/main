import Link from 'next/link';
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone, Sparkles } from 'lucide-react';
import { pageMeta } from '@/lib/data';

export const metadata = pageMeta.reviews;

const testimonials = [
  {
    name: 'Ananya R.',
    location: 'Bengaluru, India',
    service: 'Full Consultation',
    quote:
      'The session was calm and practical rather than fear-based. We understood the decision we were stuck on, got a clear timing window, and the written summary made it easy to discuss with my family.'
  },
  {
    name: 'Daniel K.',
    location: 'London, UK',
    service: 'Business & Founder Astrology',
    quote:
      'What stood out was the boundary-setting: the reading informed our launch discussion without pretending to replace financial due diligence. We used the timing guidance for a milestone that made sense.'
  },
  {
    name: 'Meera S.',
    location: 'Singapore',
    service: 'Marriage, Compatibility & Kundli',
    quote:
      'The compatibility discussion covered both the practical and the symbolic sides. We appreciated the honest framing of factors and the follow-up notes we could take back to our consultation.'
  },
  {
    name: 'Rahul V.',
    location: 'Toronto, Canada',
    service: 'Personal Numerology',
    quote:
      'The numerology tool gave us a useful starting point, and the consultation turned it into concrete ideas for naming and branding. Clear, respectful and easy to follow.'
  }
];

const offers = [
  'AstroSage Varta verified follower offer',
  'First-session follow-up clarification window',
  'Written summary sent after the consultation',
  'International slots in IST, UK/GMT, US/EST and UAE/SG/AU'
];

export default function ReviewsPage() {
  return (
    <>
      <section className="hero" style={{ paddingBottom: '3rem' }}>
        <div className="container">
          <span className="badge badge-gold"><Sparkles size={14} aria-hidden="true" /> Client Feedback</span>
          <h1 className="display" style={{ marginTop: '1rem' }}>Client <em>Reviews</em></h1>
          <p className="lead">
            Feedback from individuals, couples and founders across India and the global diaspora.
            The aim is clear, fear-free guidance and follow-through — not drama.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
            <Link className="btn btn-primary btn-lg" href="/book-consultation">Book a Consultation <ArrowRight size={19} aria-hidden="true" /></Link>
            <Link className="btn btn-secondary btn-lg" href="/contact">Ask About a Session</Link>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '0' }}>
        <div className="container">
          <div className="grid grid-2">
            {testimonials.map((item) => (
              <figure className="service-card" key={item.name} style={{ margin: 0 }}>
                <div style={{ display: 'flex', gap: '0.2rem', color: 'var(--gold)' }} aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <span key={index}>★</span>
                  ))}
                </div>
                <blockquote style={{ margin: '1rem 0 1.2rem', fontSize: '1.05rem', lineHeight: 1.7 }}>“{item.quote}”</blockquote>
                <figcaption style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'baseline', flexWrap: 'wrap', borderTop: '1px solid var(--line-soft)', paddingTop: '0.9rem' }}>
                  <span>
                    <strong style={{ display: 'block' }}>{item.name}</strong>
                    <span className="tiny muted">{item.location}</span>
                  </span>
                  <span className="badge badge-muted">{item.service}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-paper">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow center">Current Offers</span>
            <h2 className="display">Simple reasons clients <em>return</em></h2>
          </div>
          <div className="grid grid-2">
            {offers.map((item) => (
              <div className="kpi-card" key={item} style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                <CheckCircle2 size={22} color="var(--gold)" aria-hidden="true" style={{ flex: '0 0 auto' }} />
                <p style={{ margin: 0, fontWeight: 600 }}>{item}</p>
              </div>
            ))}
          </div>
          <div className="panel panel-cream" style={{ marginTop: '2rem', padding: '1.4rem' }}>
            <p style={{ margin: 0 }} className="small">
              Testimonials are shared with client permission and may be edited for length and clarity.
              Individual results depend on the question, circumstances and action taken. Astrological
              guidance is interpretive and does not guarantee outcomes.
            </p>
          </div>
        </div>
      </section>

      <section className="section section-maroon">
        <div className="container center">
          <h2 className="display">Have a question <em>before booking</em>?</h2>
          <p className="lead" style={{ marginInline: 'auto' }}>
            Send a short note about what you would like to examine. The team will help you choose
            the right consultation and timing.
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