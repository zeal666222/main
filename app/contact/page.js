import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck
} from 'lucide-react';
import { pageMeta } from '@/lib/data';

export const metadata = pageMeta.contact;

const hours = [
  { days: 'Monday – Saturday', time: '7:00 PM – 9:30 PM IST' },
  { days: 'Sunday', time: 'By prior arrangement' },
  { days: 'International clients', time: 'UK / Europe afternoon, USA / Canada morning, UAE / Singapore / Australia' }
];

const policies = [
  {
    title: 'Privacy & Data',
    text: 'Birth details, contact information and consultation notes are used only to provide your reading and follow-up. Access is limited to the practitioner and authorised team. You can request correction or deletion by contacting the team.'
  },
  {
    title: 'Terms of Service',
    text: 'Sessions are interpretive spiritual and practical guidance. They do not replace licensed medical, legal, financial or professional advice. Payment, scheduling and communication terms are confirmed at booking.'
  },
  {
    title: 'Cancellation & Rescheduling',
    text: 'Please notify the team at least 24 hours before a scheduled session where possible. Rescheduling is accommodated subject to availability; late cancellations or no-shows are handled according to the booking confirmation and applicable policy.'
  },
  {
    title: 'Disclaimer',
    text: 'Astrological interpretations are symbolic and advisory. Outcomes depend on many factors, including deliberate action. The practitioner does not guarantee specific results.'
  }
];

const faqs = [
  {
    q: 'How do I book?',
    a: 'Use the booking form, message WhatsApp +91-8736066349, or email karmicascension@neelabhshivam.com with your preferred dates and the service you need.'
  },
  {
    q: 'What do I need to share?',
    a: 'For an astrology session, your date, time and place of birth (if known), plus the specific question. For numerology, your full name and birth date. A birth-time rectification or prashna session may need more detail.'
  },
  {
    q: 'Are sessions online?',
    a: 'Yes. Online video or voice sessions are available for India and international clients. The team shares join details after confirmation.'
  },
  {
    q: 'Can I pay in INR or USD?',
    a: 'Payment options are confirmed at booking. Prices are shown in INR and USD; the team will confirm the applicable method and currency.'
  }
];

export default function ContactPage() {
  return (
    <>
      <section className="hero" style={{ paddingBottom: '3rem' }}>
        <div className="container">
          <span className="badge badge-gold"><Phone size={14} aria-hidden="true" /> Contact &amp; Hours</span>
          <h1 className="display" style={{ marginTop: '1rem' }}>Contact, <em>Hours &amp; Policies</em></h1>
          <p className="lead">
            Reach Karmic Ascension in Prayagraj for consultations, follow-ups and custom quotes.
            Online sessions are available for India and the global diaspora.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', marginTop: '1.4rem' }}>
            <a className="btn btn-primary btn-lg" href="https://wa.me/918736066349" target="_blank" rel="noreferrer">
              <MessageCircle size={19} aria-hidden="true" /> WhatsApp +91-8736066349
            </a>
            <a className="btn btn-secondary btn-lg" href="mailto:karmicascension@neelabhshivam.com">
              <Mail size={19} aria-hidden="true" /> Email the Team
            </a>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '0' }}>
        <div className="container">
          <div className="grid grid-3">
            <div className="kpi-card">
              <Phone size={22} color="var(--gold)" aria-hidden="true" />
              <h3 style={{ marginTop: '0.8rem' }}>WhatsApp / Phone</h3>
              <p className="small">
                <a href="https://wa.me/918736066349" target="_blank" rel="noreferrer" className="link-arrow">+91-8736066349</a>
                <br />
                <span className="tiny muted">Best for scheduling and quick clarifications.</span>
              </p>
            </div>
            <div className="kpi-card">
              <Mail size={22} color="var(--gold)" aria-hidden="true" />
              <h3 style={{ marginTop: '0.8rem' }}>Email</h3>
              <p className="small">
                <a href="mailto:karmicascension@neelabhshivam.com" className="link-arrow">karmicascension@neelabhshivam.com</a>
                <br />
                <span className="tiny muted">Include your preferred time zone and service.</span>
              </p>
            </div>
            <div className="kpi-card">
              <MapPin size={22} color="var(--gold)" aria-hidden="true" />
              <h3 style={{ marginTop: '0.8rem' }}>In Person / Online</h3>
              <p className="small">
                Prayagraj, Uttar Pradesh, India
                <br />
                <span className="tiny muted">Online video/voice sessions worldwide.</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-paper">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow center">Office Hours</span>
            <h2 className="display">When to <em>reach us</em></h2>
          </div>
          <div className="grid grid-3">
            {hours.map((item) => (
              <div className="kpi-card" key={item.days}>
                <Clock3 size={22} color="var(--gold)" aria-hidden="true" />
                <h3 style={{ marginTop: '0.8rem', fontSize: '1.15rem' }}>{item.days}</h3>
                <p className="small" style={{ margin: '0.4rem 0 0' }}>{item.time}</p>
              </div>
            ))}
          </div>
          <p className="tiny muted" style={{ textAlign: 'center', marginTop: '1.2rem' }}>
            All times are Indian Standard Time unless stated. International slots are confirmed during booking.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow center">Policies</span>
            <h2 className="display">Clear terms before you <em>book</em></h2>
          </div>
          <div className="grid grid-2">
            {policies.map((item) => (
              <div className="panel" key={item.title} style={{ padding: '1.4rem' }}>
                <h3 style={{ marginTop: 0 }}>{item.title}</h3>
                <p className="small muted" style={{ margin: '0.6rem 0 0' }}>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow center">Questions</span>
            <h2 className="display">Common <em>questions</em></h2>
          </div>
          <div style={{ maxWidth: '900px', marginInline: 'auto', display: 'grid', gap: '0.9rem' }}>
            {faqs.map((item) => (
              <details key={item.q} className="faq-item">
                <summary>
                  {item.q}
                  <span>+</span>
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-maroon">
        <div className="container center">
          <ShieldCheck size={28} style={{ color: 'var(--gold)' }} aria-hidden="true" />
          <h2 className="display" style={{ marginTop: '1rem' }}>Let’s start with <em>your question</em></h2>
          <p className="lead" style={{ marginInline: 'auto' }}>
            Share a few details and what you would like clarity on. The team will reply with the
            right consultation, slot and next steps.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <Link className="btn btn-gold btn-lg" href="/book-consultation">Book a Consultation <ArrowRight size={19} aria-hidden="true" /></Link>
            <a className="btn btn-secondary btn-lg" href="https://wa.me/918736066349" target="_blank" rel="noreferrer">
              <MessageCircle size={19} aria-hidden="true" /> WhatsApp
            </a>
          </div>
          <p className="tiny" style={{ marginTop: '1.2rem', color: '#f0ddcf' }}>
            <CheckCircle2 size={14} style={{ verticalAlign: '-2px', marginRight: '0.35rem' }} aria-hidden="true" />
            Responses are usually within the stated office hours.
          </p>
        </div>
      </section>
    </>
  );
}