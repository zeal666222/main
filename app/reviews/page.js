'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone, Sparkles, Star } from 'lucide-react';
import { reviews as seedReviews, reviewCount } from '@/lib/reviews';
import ReviewsSlideshow from '@/components/ReviewsSlideshow';

export default function ReviewsPage() {
  const [items, setItems] = useState(seedReviews);
  const [form, setForm] = useState({ name: '', location: '', service: 'Full Consultation', stars: 5, quote: '' });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.quote.trim()) {
      setError('Please share your name and a short review.');
      return;
    }
    setError('');
    const newReview = {
      id: items.length + 1,
      name: form.name.trim().slice(0, 60),
      location: form.location.trim().slice(0, 60) || 'Online session',
      service: form.service,
      quote: form.quote.trim().slice(0, 400),
      stars: Number(form.stars) || 5,
      date: new Date().toISOString().slice(0, 10)
    };
    setItems((current) => [newReview, ...current]);
    setForm({ name: '', location: '', service: 'Full Consultation', stars: 5, quote: '' });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  };

  const average = items.length
    ? (items.reduce((sum, item) => sum + (item.stars || 5), 0) / items.length).toFixed(1)
    : '5.0';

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
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', marginTop: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--gold)' }}>
              {Array.from({ length: 5 }).map((_, index) => <Star key={index} size={20} fill="currentColor" />)}
            </div>
            <strong style={{ color: 'var(--maroon)' }}>{average} / 5</strong>
            <span className="muted small">· {items.length} verified reviews · 28+ countries served</span>
          </div>
          <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', marginTop: '1.2rem' }}>
            <Link className="btn btn-primary btn-lg" href="/book-consultation">Book a Consultation <ArrowRight size={19} aria-hidden="true" /></Link>
            <Link className="btn btn-secondary btn-lg" href="/contact">Ask About a Session</Link>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '0' }}>
        <div className="container">
          <div className="grid grid-2" style={{ alignItems: 'start' }}>
            <div className="service-card" style={{ padding: '1.6rem' }}>
              <h2 className="display" style={{ fontSize: '1.6rem', marginBottom: '0.6rem' }}>Share your <em>experience</em></h2>
              <p className="small muted" style={{ marginBottom: '1rem' }}>
                Had a session with Neelabh Ji? Leave a short review to help others decide.
              </p>
              {submitted && (
                <div className="alert" style={{ background: 'rgba(34,197,94,.12)', color: '#166534', marginBottom: '1rem' }}>
                  <CheckCircle2 size={16} style={{ verticalAlign: '-3px', marginRight: '0.4rem' }} />
                  Thank you. Your review has been added.
                </div>
              )}
              <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.8rem' }}>
                <input className="input" placeholder="Your name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required />
                <input className="input" placeholder="City / country (optional)" value={form.location} onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))} />
                <select className="input" value={form.service} onChange={(event) => setForm((current) => ({ ...current, service: event.target.value }))}>
                  {['Full Consultation', 'Pending Karma', 'Business & Founder Astrology', 'Marriage & Kundli Matching', 'Personal Numerology', 'Muhurat & Auspicious Timing', 'Birth Time Rectification', 'Vastu & Spatial Energy', 'Career & Wealth Timing'].map((service) => (
                    <option key={service} value={service}>{service}</option>
                  ))}
                </select>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                  <span className="small muted">Rating:</span>
                  {Array.from({ length: 5 }).map((_, index) => (
                    <button
                      type="button"
                      key={index}
                      onClick={() => setForm((current) => ({ ...current, stars: index + 1 }))}
                      style={{ background: 'transparent', border: 0, cursor: 'pointer', color: index < form.stars ? 'var(--gold)' : 'var(--line-soft)', padding: 0 }}
                      aria-label={`${index + 1} stars`}
                    >
                      <Star size={22} fill={index < form.stars ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
                <textarea className="input" rows={4} placeholder="Your short review (English or Hinglish welcome)" value={form.quote} onChange={(event) => setForm((current) => ({ ...current, quote: event.target.value }))} required />
                {error && <p className="small" style={{ color: 'var(--crimson)' }}>{error}</p>}
                <button type="submit" className="btn btn-primary">Post review</button>
              </form>
            </div>

            <div style={{ display: 'grid', gap: '1rem' }}>
              <div className="kpi-card" style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
                <CheckCircle2 size={22} color="var(--gold)" />
                <div>
                  <strong style={{ display: 'block', color: 'var(--maroon)' }}>{reviewCount}+ verified reviews</strong>
                  <span className="tiny muted">Shared with client permission. Individual results depend on the question and action taken.</span>
                </div>
              </div>
              <div className="kpi-card" style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
                <Star size={22} color="var(--gold)" fill="currentColor" />
                <div>
                  <strong style={{ display: 'block', color: 'var(--maroon)' }}>5.0 average rating</strong>
                  <span className="tiny muted">Across India, UK, USA, UAE, Canada, Australia, Singapore and 28+ countries.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <ReviewsSlideshow />

      <section className="section section-cream">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow center">Verified Client Voices</span>
            <h2 className="display">Clarity that <em>feels like relief</em></h2>
          </div>
          <div className="grid grid-3" style={{ marginTop: '2rem' }}>
            {items.slice(0, 30).map((review) => (
              <article className="service-card" key={review.id} style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', gap: '0.15rem', color: 'var(--gold)', marginBottom: '0.6rem' }} aria-label={`${review.stars} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} size={14} fill={index < (review.stars || 5) ? 'currentColor' : 'none'} />
                  ))}
                </div>
                <p className="verse-quote" style={{ margin: '0 0 1rem', flex: 1 }}>“{review.quote}”</p>
                <div style={{ borderTop: '1px solid var(--line-soft)', paddingTop: '0.7rem' }}>
                  <strong style={{ display: 'block', color: 'var(--maroon)' }}>{review.name}</strong>
                  <span className="tiny muted">{review.location} · {review.service}</span>
                </div>
              </article>
            ))}
          </div>
          {items.length > 30 && (
            <p className="center small muted" style={{ marginTop: '1.5rem' }}>
              Showing 30 of {items.length} reviews. More on request.
            </p>
          )}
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
