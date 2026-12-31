'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, ImageIcon, X } from 'lucide-react';
import { useSiteData } from '@/lib/site-data';

export default function GalleryExperience() {
  const { gallery } = useSiteData();
  const [active, setActive] = useState(null);
  const images = Array.isArray(gallery) ? gallery : [];

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setActive(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const open = (item) => setActive(item);
  const close = () => setActive(null);

  const navigate = (direction) => {
    if (!images.length) return;
    const index = images.findIndex((item) => item.id === active?.id);
    const next = images[(index + direction + images.length) % images.length];
    setActive(next);
  };

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event) => {
      if (event.key === 'ArrowRight') navigate(1);
      if (event.key === 'ArrowLeft') navigate(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, images]);

  return (
    <>
      <section className="hero" style={{ paddingBottom: '3rem' }}>
        <div className="container">
          <span className="badge badge-gold"><ImageIcon size={14} aria-hidden="true" /> Official Portraits &amp; Sanctuary Moments</span>
          <h1 className="display" style={{ marginTop: '1rem' }}>Astro Neelabh Shivam Ji <em>Photo Gallery</em></h1>
          <p className="lead">
            Curated portraits and study scenes from Prayagraj, the research desk and global
            consultation sessions. The gallery is managed through the live CMS, so the team can
            upload, reorder, caption or replace images without changing code.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
            <Link className="btn btn-primary" href="/book-consultation">Book a Consultation</Link>
            <Link className="btn btn-secondary" href="/admin">Admin Photo CMS</Link>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '0' }}>
        <div className="container">
          {images.length === 0 ? (
            <div className="panel" style={{ padding: '2rem', textAlign: 'center' }}>
              <p>No gallery images are configured yet. The team can add them in the Admin CMS.</p>
            </div>
          ) : (
            <div className="gallery-grid">
              {images.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="gallery-tile"
                  onClick={() => open(item)}
                  aria-label={`View larger image: ${item.title}`}
                >
                  <img src={item.url} alt={item.alt || item.title} loading="lazy" decoding="async" />
                  <span className="gallery-tile-caption">
                    <strong>{item.title}</strong>
                    <span>{item.caption}</span>
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="panel" style={{ marginTop: '2rem', padding: '1.4rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <ImageIcon size={28} color="var(--gold)" aria-hidden="true" />
            <p style={{ margin: 0, flex: 1, minWidth: '240px' }}>
              <strong style={{ color: 'var(--maroon)' }}>Admin note:</strong> images are stored in the
              Supabase <code>site-media</code> bucket and listed through the <code>gallery</code> site content
              JSON. Add or replace photos from the Admin CMS.
            </p>
            <Link className="btn btn-secondary btn-sm" href="/admin">Open Photo CMS</Link>
          </div>
        </div>
      </section>

      {active && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={active.title} onClick={close}>
          <div className="lightbox-content" onClick={(event) => event.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', padding: '1rem' }}>
              <h3 style={{ margin: 0, color: 'var(--maroon)' }}>{active.title}</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={close} aria-label="Close lightbox"><X size={18} /></button>
            </div>
            <img src={active.url} alt={active.alt || active.title} loading="lazy" decoding="async" />
            <p style={{ padding: '0 1rem 1rem' }}>{active.caption}</p>
            <div style={{ display: 'flex', gap: '0.5rem', padding: '0 1rem 1rem' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}>Previous</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate(1)}>Next</button>
            </div>
          </div>
        </div>
      )}

      <section className="section section-cream">
        <div className="container center">
          <h2 className="display">See the practice in <em>context</em></h2>
          <p className="lead" style={{ marginInline: 'auto' }}>
            Book a consultation to meet the person behind the gallery, or explore the published
            research and client stories.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <Link className="btn btn-primary btn-lg" href="/book-consultation">Book a Consultation</Link>
            <Link className="btn btn-secondary btn-lg" href="/research">Research</Link>
          </div>
        </div>
      </section>
    </>
  );
}