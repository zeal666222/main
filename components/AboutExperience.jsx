'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, ImageIcon, Sparkles, Star } from 'lucide-react';
import { useSiteData } from '@/lib/site-data';

const timeline = [
  {
    year: '2009',
    title: 'The study begins',
    text: 'Neelabh begins independent study of Vedic Astrology during graduation, reading Parashari, divisional charts and the classical texts with analytical rigour and clarity.'
  },
  {
    year: '2019',
    title: 'Formal Guru-Parampara',
    text: 'Formal mentorship under a Guru-Parampara lineage deepens the practical and spiritual foundation, including remedies, muhurat and client counselling.'
  },
  {
    year: '2023',
    title: 'Lunar Astro Publication',
    text: 'Published works include “Rahu and Ketu, Desires and Amrit” in Lunar Astro Magazine Volume 2 (2023) and the 2027 research monograph “Karmic Threshold 2027”.'
  },
  {
    year: 'Today',
    title: 'Karmic Ascension',
    text: 'Online consultations for India and the global diaspora, with a focus on fear-free interpretation, practical remedies and clear follow-up.'
  }
];

const credentials = [
  'Software engineer by profession',
  'Vedic Astrology study since 2009',
  'Formal Guru-Parampara training since 2019',
  'Published research, Lunar Astro Magazine Vol. 2 (2023)',
  'AstroSage Varta advisor profile',
  'Online sessions for India, UK, USA, Canada, UAE, Singapore & Australia'
];

const expertise = [
  { href: '/pending-karma', title: 'Pending Karma & Past Life', text: 'Rahu-Ketu axis, Atmakaraka, prarabdha and practical remedies.' },
  { href: '/marriage-kundli', title: 'Marriage & Kundli Matching', text: 'Ashtakoot, Navamsa D9, Manglik nuance and timing.' },
  { href: '/career-wealth', title: 'Career & Wealth Timing', text: 'D10, 2nd/11th houses and foreign settlement yogas.' },
  { href: '/astrology-business', title: 'Business & Founder Astrology', text: 'Founder decisions, partnerships and launch windows.' },
  { href: '/numerology-personal', title: 'Personal & Business Numerology', text: 'Mulank, Bhagyank, Lo Shu and brand vibration.' },
  { href: '/vastu-energy', title: 'Vastu & Muhurat', text: '16-zone energy audit and city-adjusted auspicious timing.' }
];

export default function AboutExperience({ extended = false }) {
  const { content, gallery } = useSiteData();
  const aboutImage = content.about_image_url || '/images/hero-neelabh.webp';
  const lineageImage = content.lineage_image_url || '/images/hero-neelabh.webp';
  const galleryImages = gallery || [];

  return (
    <>
      <section className="hero" style={{ paddingBottom: '3rem' }}>
        <div className="container-wide hero-grid">
          <div className="hero-copy">
            <span className="badge badge-gold" style={{ marginBottom: '1rem' }}>
              <Sparkles size={14} aria-hidden="true" /> Guru-Parampara · Analytical Rigour
            </span>
            <h1 className="display">
              {extended ? <>About <em>Me</em> — Astro Neelabh Shivam Ji</> : <>About <em>Astro Neelabh Shivam Ji</em></>}
            </h1>
            <p className="lead">
              A software engineer by profession and a Vedic astrologer by serious, lifelong study. Based in
              Prayagraj, he reads charts with analytical rigour, fear-free language and practical follow-through.
            </p>
            <p className="muted">{content.about_bio}</p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-lg" href="/book-consultation">
                Book a Consultation <ArrowRight size={19} aria-hidden="true" />
              </Link>
              <Link className="btn btn-secondary btn-lg" href="/research">Read Published Research</Link>
            </div>
            <div className="hero-proof">
              <span><strong>Prayagraj</strong> Uttar Pradesh, India</span>
              <span><strong>English / Hindi</strong> &amp; international slots</span>
              <span><strong>Online</strong> video / voice</span>
            </div>
          </div>

          <div className="hero-art">
            <div className="portrait-frame">
              <img src={aboutImage} alt="Astro Neelabh Shivam Ji, founder of Karmic Ascension" loading="lazy" decoding="async" width="1000" height="1250" />
              <div className="portrait-caption">
                <span>
                  <strong>Astro Neelabh Shivam Ji</strong>
                  Founder · Karmic Ascension – Vedic Astrology™
                </span>
                <span className="badge badge-gold">AstroSage Varta</span>
              </div>
            </div>
            <div className="float-chip one"><Star size={16} aria-hidden="true" fill="currentColor" /> 5.0 ★ (97 Google reviews)</div>
            <div className="float-chip two"><ImageIcon size={16} aria-hidden="true" /> Gallery &amp; Media</div>
          </div>
        </div>
      </section>

      {extended ? (
        <section className="section section-cream" style={{ paddingTop: '2.2rem', paddingBottom: '2.2rem' }}>
          <div className="container">
            <div className="grid grid-4">
              {[
                ['Since 2009', 'Independent Jyotish study'],
                ['Since 2019', 'Formal Guru-Parampara training'],
                ['97 ★', 'Google reviews from clients'],
                ['2027', 'Karmic Threshold research desk']
              ].map(([label, caption]) => (
                <div key={label} className="kpi-card" style={{ background: '#fff', borderTopColor: 'var(--gold)', textAlign: 'center' }}>
                  <strong style={{ display: 'block', fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--maroon)' }}>{label}</strong>
                  <span className="small muted">{caption}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="section section-cream">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow center">Lineage &amp; Credentials</span>
            <h2 className="display">A practice built on <em>study, guidance and follow-through</em></h2>
          </div>
          <div className="grid grid-3">
            {credentials.map((item) => (
              <div key={item} className="kpi-card" style={{ background: '#fff', borderTopColor: 'var(--gold)' }}>
                <CheckCircle2 size={22} color="var(--gold)" aria-hidden="true" />
                <p style={{ margin: '0.7rem 0 0', fontWeight: 700, color: 'var(--maroon)' }}>{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow center">Journey</span>
            <h2 className="display">From independent study to <em>formal lineage</em></h2>
            <p className="lead" style={{ marginInline: 'auto' }}>
              Astro Neelabh Shivam Ji is a software engineer by profession. Vedic astrology has been a serious
              study for him since 2009, and his practice now runs online for clients across India and abroad.
            </p>
          </div>
          <div className="grid grid-2" style={{ marginTop: '2rem' }}>
            {timeline.map((item) => (
              <article className="service-card" key={item.year}>
                <span className="badge badge-gold">{item.year}</span>
                <h3 style={{ marginTop: '0.8rem' }}>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {extended ? (
        <section className="section section-paper">
          <div className="container">
            <div className="section-header">
              <span className="eyebrow center">Services</span>
              <h2 className="display">Where his guidance is <em>most sought</em></h2>
              <p className="lead" style={{ marginInline: 'auto' }}>
                Focused, one-to-one Vedic consultations — each with a clear question, a careful chart reading and a practical next step.
              </p>
            </div>
            <div className="grid grid-3" style={{ marginTop: '2rem' }}>
              {expertise.map((item) => (
                <Link key={item.href} href={item.href} className="service-card" style={{ textDecoration: 'none' }}>
                  <span className="badge badge-gold">Consultation</span>
                  <h3 style={{ marginTop: '0.8rem' }}>{item.title}</h3>
                  <p>{item.text}</p>
                  <span style={{ marginTop: 'auto', color: 'var(--crimson)', fontWeight: 800, fontSize: '0.85rem' }}>
                    Explore service <ArrowRight size={15} style={{ verticalAlign: '-3px' }} aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="section section-paper">
        <div className="container-wide">
          <div className="grid grid-2" style={{ alignItems: 'center' }}>
            <div>
              <span className="eyebrow">The Method</span>
              <h2 className="display">Karmic Ascension is a <em>practical framework</em></h2>
              <p>
                The method starts with the chart and the specific question, then separates pattern from
                noise. It avoids fear-based predictions and focuses on what can be understood, worked with
                and verified.
              </p>
              <ol style={{ paddingLeft: '1.2rem' }}>
                <li><strong>Calibrate:</strong> confirm birth data, context and the real question behind the question.</li>
                <li><strong>Read:</strong> examine lagna, houses, planets, dashas and relevant divisional charts.</li>
                <li><strong>Translate:</strong> turn the result into plain language with practical timing and remedies.</li>
                <li><strong>Follow up:</strong> review the response, adjust the plan and keep the guidance actionable.</li>
              </ol>
            </div>
            <div className="portrait-frame" style={{ transform: 'rotate(-0.7deg)' }}>
              <img src={lineageImage} alt="Astro Neelabh Shivam Ji at the research desk" loading="lazy" decoding="async" width="1000" height="1250" />
              <div className="portrait-caption">
                <span>
                  <strong>Research &amp; Lineage</strong>
                  Lunar Astro Magazine Vol. 2 (2023)
                </span>
                <span className="badge badge-gold">Published</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-maroon">
        <div className="container">
          <div className="grid grid-2" style={{ alignItems: 'center' }}>
            <div>
              <span className="eyebrow">Published Work</span>
              <h2 className="display">Research that <em>explains the symbolism</em></h2>
              <p>
                The Lunar Astro papers explore Rahu-Ketu, desire, Amrit, Atmakaraka and Navansh with
                classical references and practical case-study summaries.
              </p>
              <Link className="btn btn-gold" href="/research">Read the Research <ArrowRight size={18} aria-hidden="true" /></Link>
            </div>
            <div className="grid grid-2">
              <div className="panel" style={{ padding: '1.4rem' }}>
                <span className="badge badge-gold">Volume 2 · 2023</span>
                <h4 style={{ marginTop: '0.8rem' }}>Rahu and Ketu, Desires and Amrit</h4>
                <p className="small" style={{ color: '#f0ddcf' }}>
                  Samudra Manthan, Aquarius, the 2nd/11th houses, and the alignment of desire with dharma.
                </p>
              </div>
              <div className="panel" style={{ padding: '1.4rem' }}>
                <span className="badge badge-gold">2027 Monograph</span>
                <h4 style={{ marginTop: '0.8rem' }}>Karmic Threshold 2027</h4>
                <p className="small" style={{ color: '#f0ddcf' }}>
                  Dasha–transit convergence, D9/D10 ratification and a fear-free remedial protocol.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow center">Gallery &amp; Media</span>
            <h2 className="display">Portraits, teaching and <em>sanctuary moments</em></h2>
            <p className="lead">A visual record of Astro Neelabh Shivam Ji’s practice, research and international consultations.</p>
          </div>
          <div className="grid grid-4">
            {(galleryImages.length ? galleryImages : []).slice(0, 4).map((item) => (
              <Link key={item.id} href="/gallery" className="service-card" style={{ padding: '0.8rem' }}>
                <img src={item.url} alt={item.alt || item.title} loading="lazy" decoding="async" style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: '10px' }} />
                <div style={{ padding: '0.65rem 0.25rem 0.25rem' }}>
                  <strong style={{ display: 'block', fontFamily: 'var(--font-display)', color: 'var(--maroon)' }}>{item.title}</strong>
                  <span className="tiny muted">{item.caption}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container center">
          <h2 className="display">Let’s begin with <em>your question</em></h2>
          <p className="lead" style={{ marginInline: 'auto' }}>
            Share your birth details and what you would like clarity on. The team will help you choose
            the right session and timing.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <Link className="btn btn-primary btn-lg" href="/book-consultation">Book a Consultation</Link>
            <Link className="btn btn-secondary btn-lg" href="/contact">Contact the Team</Link>
          </div>
        </div>
      </section>
    </>
  );
}
