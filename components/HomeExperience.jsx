'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BriefcaseBusiness,
  Globe2,
  HeartHandshake,
  Images,
  LineChart,
  Sparkles,
  Star
} from 'lucide-react';
import { useSiteData } from '@/lib/site-data';
import { useCurrency } from '@/lib/currency';
import ReviewsSlideshow from '@/components/ReviewsSlideshow';
import ServiceCard from './ServiceCard';

const intents = [
  {
    href: '/pending-karma',
    icon: Sparkles,
    label: 'Individual Seeker',
    title: 'Decode pending karma',
    text: 'Past-life patterns, Rahu-Ketu lessons and fear-free remedies for repeating life themes.'
  },
  {
    href: '/astrology-business',
    icon: BriefcaseBusiness,
    label: 'Business Founder',
    title: 'Protect and time the venture',
    text: 'Founder decisions, partner synastry, launch timing and D10/KP insight for enterprises.'
  },
  {
    href: '/marriage-kundli',
    icon: HeartHandshake,
    label: 'Marriage & Family',
    title: 'Match with clarity',
    text: 'Ashtakoot, Navamsa, Manglik nuance and marriage timing for a confident next step.'
  },
  {
    href: '/numerology-personal',
    icon: LineChart,
    label: 'Numerology',
    title: 'Name, numbers and direction',
    text: 'Mulank, Bhagyank, Lo Shu planes, name vibration and practical lucky guidance.'
  }
];

import { reviews as allReviews, reviewCount } from '@/lib/reviews';

const reviews = allReviews.slice(0, 3);

export default function HomeExperience() {
  const { content, services, gallery } = useSiteData();
  const { money } = useCurrency();

  const featured = services.filter((service) => service.isFeatured).slice(0, 4);
  const displayServices = featured.length ? featured : services.slice(0, 4);
  const heroImage = content.hero_image_url || '/images/portrait-neelabh.svg';
  const galleryImages = (gallery || []).slice(0, 4);

  return (
    <>
      <section className="hero">
        <div className="container-wide hero-grid">
          <div className="hero-copy">
            <span className="badge badge-gold" style={{ marginBottom: '1rem' }}>
              <Sparkles size={14} aria-hidden="true" /> Prayagraj · Since 2009 · Formal Lineage 2019
            </span>
            <h1 className="display">
              {content.hero_title || 'Decode Your Pending Karma with <em>Analytical Vedic Precision</em>'}
            </h1>
            <p className="lead">{content.hero_subtitle}</p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-lg" href="/book-consultation">
                Book a Vedic Session <ArrowRight size={19} aria-hidden="true" />
              </Link>
              <Link className="btn btn-secondary btn-lg" href="/tools-numerology">
                Try Free Lo Shu Numerology
              </Link>
            </div>
            <div className="hero-proof">
              <span><strong>5.0 ★</strong> 209 verified client reviews</span>
              <span><strong>28+ countries</strong> served worldwide</span>
              <span><strong>India &amp; NRI</strong> INR / USD pricing</span>
            </div>
          </div>

          <div className="hero-art">
            <div className="portrait-frame">
              <img src={heroImage} alt="Neelabh Shivam Ji, founder of Karmic Ascension Vedic Astrology" />
              <div className="portrait-caption">
                <span>
                  <strong>Neelabh Shivam Ji</strong>
                  Founder · Guru-Parampara Jyotish Researcher
                </span>
                <span className="badge badge-gold">Prayagraj</span>
              </div>
            </div>
            <div className="float-chip one">
              <Globe2 size={16} aria-hidden="true" /> Global sessions · UK / USA / UAE / SG
            </div>
            <div className="float-chip two">
              <Star size={16} aria-hidden="true" fill="currentColor" /> 5.0 rated · 209 reviews
            </div>
          </div>
        </div>

        <div className="container-wide">
          <div className="kpi-strip">
            <div className="kpi">
              <strong>Since 2009</strong>
              <span>Independent Jyotish research &amp; practice</span>
            </div>
            <div className="kpi">
              <strong>2019</strong>
              <span>Formal Guru-Parampara training began</span>
            </div>
            <div className="kpi">
              <strong>Lunar Astro</strong>
              <span>Vol. 2 (2023) published research</span>
            </div>
            <div className="kpi">
              <strong>{money(401, 35)}</strong>
              <span>From · focused consultations, INR/USD</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow center">Select Your Intent</span>
            <h2 className="display">A reading for <em>what you are living</em></h2>
            <p className="lead">
              Whether you are facing a repeating pattern, deciding on a venture, planning a marriage, or
              simply want to understand the numbers, start with the area that feels most urgent.
            </p>
          </div>
          <div className="grid grid-4" style={{ marginTop: '2rem' }}>
            {intents.map((intent) => {
              const Icon = intent.icon;
              return (
                <Link key={intent.href} href={intent.href} className="service-card" style={{ textDecoration: 'none' }}>
                  <span className="service-icon"><Icon size={24} aria-hidden="true" /></span>
                  <span className="badge" style={{ marginBottom: '0.7rem' }}>{intent.label}</span>
                  <h3>{intent.title}</h3>
                  <p>{intent.text}</p>
                  <span className="link-arrow" style={{ marginTop: 'auto' }}>
                    Explore <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow center">Signature Consultations</span>
            <h2 className="display">Guidance with a <em>practical next step</em></h2>
            <p className="lead">
              Every session includes a plain-language reading and a remedy or action plan. Choose a focused
              consultation or begin with the full holistic synthesis.
            </p>
          </div>
          <div className="card-grid" style={{ marginTop: '2rem' }}>
            {displayServices.map((service, index) => (
              <ServiceCard key={service.id} service={service} featured={index === 0} index={index} />
            ))}
          </div>
          <div className="center" style={{ marginTop: '2rem' }}>
            <Link className="btn btn-secondary" href="/packages-pricing">
              View all packages &amp; INR/USD pricing <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid grid-2" style={{ alignItems: 'center' }}>
            <div>
              <span className="eyebrow">The Person Behind the Chart</span>
              <h2 className="display">Analytical rigour, a seeker's <em>devotion</em></h2>
              <p className="lead">
                Neelabh Shivam Ji has studied Vedic Astrology since 2009, completed formal
                Guru-Parampara training in 2019, and published research in Lunar Astro Magazine
                Volume 2 (2023). His Karmic Ascension method blends analytical precision with
                practical, fear-free remedies.
              </p>
              <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
                <Link className="btn btn-primary" href="/about">Read the Full Story</Link>
                <Link className="btn btn-secondary" href="/gallery">
                  <Images size={18} aria-hidden="true" /> View Gallery
                </Link>
              </div>
            </div>
            <div className="grid grid-2">
              {galleryImages.length
                ? galleryImages.map((item) => (
                    <Link key={item.id} href="/gallery" className="service-card" style={{ padding: '0.8rem' }}>
                      <img
                        src={item.url}
                        alt={item.alt || item.title}
                        style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: '10px' }}
                      />
                      <div style={{ padding: '0.65rem 0.25rem 0.25rem' }}>
                        <strong style={{ display: 'block', fontFamily: 'var(--font-display)', color: 'var(--maroon)' }}>
                          {item.title}
                        </strong>
                        <span className="tiny muted">{item.caption}</span>
                      </div>
                    </Link>
                  ))
                : null}
            </div>
          </div>
        </div>
      </section>

      <section className="section section-maroon">
        <div className="container">
          <div className="grid grid-2" style={{ alignItems: 'center' }}>
            <div>
              <span className="eyebrow">Published Research</span>
              <h2 className="display">Understanding the <em>nodal axis</em></h2>
              <p>
                Explore “Rahu and Ketu, Desires and Amrit” from Lunar Astro Magazine Vol. 2 (2023),
                and the step-by-step Navansh methodology in “Soul Desire – Atmakaraka in Navansh”.
              </p>
              <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
                <Link className="btn btn-gold" href="/research">Read the Research</Link>
                <Link className="btn btn-secondary" href="/tools-numerology">Free Lo Shu Tool</Link>
              </div>
            </div>
            <div className="grid grid-2">
              <div className="panel" style={{ padding: '1.4rem' }}>
                <span className="badge badge-gold">Paper 01</span>
                <h4 style={{ marginTop: '0.8rem' }}>Rahu and Ketu, Desires and Amrit</h4>
                <p className="small">Samudra Manthan, Aquarius, the 2nd/11th houses, and aligning desire with dharma.</p>
              </div>
              <div className="panel" style={{ padding: '1.4rem' }}>
                <span className="badge badge-gold">Paper 02</span>
                <h4 style={{ marginTop: '0.8rem' }}>Soul Desire – Atmakaraka in Navansh</h4>
                <p className="small">Rasi + Navansh (D9) methodology with case-study summaries and practical application.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow center">Verified Client Voices</span>
            <h2 className="display">Clarity that <em>feels like relief</em></h2>
          </div>
          <div className="grid grid-3" style={{ marginTop: '2rem' }}>
            {reviews.map((review) => (
              <article className="service-card" key={review.name}>
                <span className="badge badge-green"><Star size={13} aria-hidden="true" fill="currentColor" /> 5.0 Verified</span>
                <p className="verse-quote" style={{ margin: '1rem 0' }}>“{review.quote}”</p>
                <strong style={{ color: 'var(--maroon)' }}>{review.name}</strong>
                <span className="tiny muted">{review.location} · {review.service}</span>
              </article>
            ))}
          </div>
          <div className="center" style={{ marginTop: '2rem' }}>
            <Link className="btn btn-secondary" href="/reviews">Read All {reviewCount} Reviews</Link>
          </div>
        </div>
      </section>

      <ReviewsSlideshow />

      <section className="section section-cream">
        <div className="container center">
          <span className="eyebrow center">Start Where You Are</span>
          <h2 className="display">A single question can <em>change the conversation</em></h2>
          <p className="lead" style={{ marginInline: 'auto' }}>
            Try the free Lo Shu and Mulank calculator, or send a booking request. The team will
            follow up on WhatsApp or email with a suitable slot and payment option.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <Link className="btn btn-primary btn-lg" href="/tools-numerology">
              Try the Free Calculator <ArrowRight size={19} aria-hidden="true" />
            </Link>
            <Link className="btn btn-secondary btn-lg" href="/book-consultation">Book a Consultation</Link>
          </div>
        </div>
      </section>
    </>
  );
}