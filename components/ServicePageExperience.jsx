'use client';

import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Globe2,
  Languages,
  MessageCircle,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { useCurrency, Price } from '@/lib/currency';
import { useSiteData } from '@/lib/site-data';
import { getServicePageImage } from '@/lib/service-images';
import ServiceCard from './ServiceCard';
import { whatsappUrl } from '@/lib/utils';

export default function ServicePageExperience({ page: pageDefaults, slug }) {
  const { services, serviceImages, servicePageContent } = useSiteData();
  const page = { ...pageDefaults, ...(servicePageContent?.[slug] || {}) };
  const { money } = useCurrency();

  const priceService =
    services.find((service) => service.id === page.priceServiceId) ||
    services.find((service) => service.pageSlug === slug) ||
    services[0];

  const related = services
    .filter((service) => service.id !== priceService?.id)
    .slice(0, 3);

  const bookingHref = `/book-consultation?service=${encodeURIComponent(
    priceService?.title || page.title
  )}`;

  const heroImage =
    serviceImages?.[slug] ||
    getServicePageImage(slug);

  return (
    <>
      <section className="hero" style={{ paddingBottom: '3rem' }}>
        <div className="container-wide hero-grid">
          <div className="hero-copy">
            <span className="badge badge-gold" style={{ marginBottom: '1rem' }}>
              <Sparkles size={14} aria-hidden="true" /> {page.eyebrow}
            </span>
            <h1 className="display">
              {String(page.title || '').split('&').map((part, index, parts) => (
                <span key={`${part}-${index}`}>
                  {part}
                  {index < parts.length - 1 ? <em>&amp;</em> : null}
                </span>
              ))}
            </h1>
            <p className="lead">{page.intro}</p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-lg" href={bookingHref}>
                Book this consultation <ArrowRight size={19} aria-hidden="true" />
              </Link>
              <Link className="btn btn-secondary btn-lg" href="/packages-pricing">Compare Pricing</Link>
            </div>
            <div className="hero-proof">
              <span><Clock3 size={16} aria-hidden="true" /> {priceService?.durationMins ? `${priceService.durationMins} minutes` : '30–60 minutes'}</span>
              <span><Globe2 size={16} aria-hidden="true" /> Online video / voice</span>
              <span><Languages size={16} aria-hidden="true" /> English / Hindi</span>
            </div>
          </div>

          <div className="hero-art">
            <div className="service-hero-media" style={{ width: '100%', maxWidth: '460px', justifySelf: 'end' }}>
              <picture>
                <source srcSet={heroImage.src} type="image/webp" />
                <img
                  src={heroImage.src}
                  alt={heroImage.alt || page.title}
                  loading="lazy"
                  decoding="async"
                  width="1200"
                  height="900"
                />
              </picture>
            </div>
            <div className="panel" style={{ padding: '1.8rem', width: '100%', maxWidth: '430px', justifySelf: 'end' }}>
              <span className="badge">Session Details</span>
              <div style={{ margin: '1.2rem 0 0.6rem' }}>
                <div className="price" style={{ fontSize: 'clamp(2rem, 1rem + 2vw, 3.2rem)' }}>
                  <Price inr={priceService?.priceInr || 0} usd={priceService?.priceUsd || 0} />
                </div>
                <p className="tiny muted" style={{ margin: 0 }}>
                  {money(priceService?.priceInr || 0, priceService?.priceUsd || 0)} INR equivalent · INR/USD toggle in the top bar
                </p>
              </div>
              <ul style={{ paddingLeft: '1.1rem', margin: '1rem 0 1.2rem' }}>
                <li>{priceService?.durationMins ? `${priceService.durationMins}-minute live session` : '30–60 minute live session'}</li>
                <li>Video call or voice consultation</li>
                <li>Written summary and follow-up clarifications</li>
                <li>Plain-language interpretation, no fear-based predictions</li>
              </ul>
              <a className="btn btn-secondary btn-block" href={whatsappUrl(`Hello, I would like to book ${priceService?.title || 'a consultation'}.`)} target="_blank" rel="noreferrer">
                <MessageCircle size={18} aria-hidden="true" /> Ask on WhatsApp
              </a>
              <p className="tiny muted" style={{ margin: '0.9rem 0 0' }}>
                <ShieldCheck size={14} aria-hidden="true" /> Payment options are shown at booking.
              </p>
            </div>
            <div className="float-chip one"><Sparkles size={16} aria-hidden="true" /> {page.eyebrow}</div>
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow center">What the Session Covers</span>
            <h2 className="display">A focused reading with <em>practical follow-through</em></h2>
          </div>
          <div className="grid grid-3">
            {page.highlights.map((item, index) => (
              <div key={item} className="kpi-card" style={{ background: '#fff', borderTopColor: 'var(--gold)' }}>
                <span className="badge badge-gold" style={{ marginBottom: '0.6rem' }}>0{index + 1}</span>
                <p style={{ margin: 0, fontWeight: 700, color: 'var(--maroon)' }}>{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-wide">
          <div className="grid grid-2" style={{ alignItems: 'start' }}>
            <div className="panel" style={{ padding: 'clamp(1.4rem, 2vw, 2rem)' }}>
              <span className="eyebrow">Included</span>
              <h2 style={{ fontSize: 'clamp(1.6rem, 1.2rem + 1.2vw, 2.3rem)' }}>What you receive</h2>
              <ul style={{ paddingLeft: '1.2rem' }}>
                {page.includes.map((item) => (
                  <li key={item} style={{ marginBottom: '0.65rem' }}>
                    <CheckCircle2 size={17} style={{ display: 'inline', marginRight: '0.45rem', color: 'var(--gold)' }} aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="panel" style={{ padding: 'clamp(1.4rem, 2vw, 2rem)' }}>
              <span className="eyebrow">Process</span>
              <h2 style={{ fontSize: 'clamp(1.6rem, 1.2rem + 1.2vw, 2.3rem)' }}>How the session works</h2>
              <ol style={{ paddingLeft: '1.2rem' }}>
                {page.process.map((item, index) => (
                  <li key={item} style={{ marginBottom: '0.8rem' }}>
                    <strong style={{ color: 'var(--crimson)' }}>Step {index + 1}.</strong> {item}
                  </li>
                ))}
              </ol>
              <div style={{ borderTop: '1px solid var(--line-soft)', marginTop: '1rem', paddingTop: '1rem' }}>
                <p className="small muted" style={{ margin: 0 }}>
                  <ShieldCheck size={16} style={{ verticalAlign: '-2px', marginRight: '0.35rem' }} aria-hidden="true" />
                  {page.note}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-paper">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow center">Questions</span>
            <h2 className="display">Common <em>questions</em></h2>
          </div>
          <div style={{ maxWidth: '900px', marginInline: 'auto', display: 'grid', gap: '0.9rem' }}>
            {page.faq.map((item) => (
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

      <section className="section section-cream">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow center">Continue Exploring</span>
            <h2 className="display">Perhaps another <em>angle</em> fits better</h2>
          </div>
          <div className="card-grid">
            {related.map((service, index) => (
              <ServiceCard key={service.id} service={service} index={index} images={serviceImages} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section-maroon">
        <div className="container center">
          <h2 className="display">When are you ready to <em>begin</em>?</h2>
          <p className="lead" style={{ marginInline: 'auto' }}>
            Share your birth details and the question you want to examine. The team will confirm a
            suitable slot and the payment options for India or international clients.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <Link className="btn btn-gold btn-lg" href={bookingHref}>Book Consultation</Link>
            <Link className="btn btn-secondary btn-lg" href="/packages-pricing">See All Packages</Link>
          </div>
        </div>
      </section>
    </>
  );
}