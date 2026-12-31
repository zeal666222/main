import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, Clock3, FileText, ShieldCheck } from 'lucide-react';
import { getPaperBySlug, papers } from '@/lib/research';

export function generateStaticParams() {
  return papers.map((paper) => ({ slug: paper.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const paper = getPaperBySlug(slug);
  if (!paper) return { title: 'Paper Not Found | Karmic Ascension' };
  return {
    title: `${paper.title} | Karmic Ascension Research`,
    description: paper.abstract.slice(0, 160),
    keywords: paper.keywords
  };
}

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export default async function ResearchPaperPage({ params }) {
  const { slug } = await params;
  const paper = getPaperBySlug(slug);
  if (!paper) notFound();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: paper.title,
    alternativeHeadline: paper.subtitle,
    abstract: paper.abstract,
    keywords: paper.keywords.join(', '),
    author: { '@type': 'Person', name: 'Astro Neelabh Shivam Ji' },
    publisher: { '@type': 'Organization', name: 'Karmic Ascension – Vedic Astrology' },
    datePublished: paper.slug === 'karmic-threshold-2027' ? '2027-01-01' : '2023-01-01',
    mainEntityOfPage: `${siteUrl}/research/${paper.slug}`
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <article className="paper-page">
        <header className="paper-hero">
          <div className="container-narrow">
            <Link className="link-arrow" href="/research"><ArrowLeft size={15} aria-hidden="true" /> All Research</Link>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '1.2rem' }}>
              <span className="badge badge-gold"><FileText size={14} aria-hidden="true" /> {paper.number}</span>
              {paper.readingTime && <span className="badge badge-muted"><Clock3 size={13} aria-hidden="true" /> {paper.readingTime}</span>}
            </div>
            <h1 className="display" style={{ marginTop: '1rem' }}>{paper.title}</h1>
            <p className="lead">{paper.subtitle}</p>
            <div className="paper-byline">
              <span>By <strong>Astro Neelabh Shivam Ji</strong></span>
              <span>·</span>
              <span>{paper.published || 'Karmic Ascension Research Desk'}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '1rem' }}>
              {paper.keywords.map((keyword) => <span className="badge" key={keyword}>{keyword}</span>)}
            </div>
          </div>
        </header>

        <div className="section" style={{ paddingTop: '2rem' }}>
          <div className="container-wide paper-layout">
            <aside className="paper-toc">
              <div className="panel" style={{ padding: '1.1rem', position: 'sticky', top: '120px' }}>
                <span className="eyebrow"><BookOpen size={14} aria-hidden="true" /> Contents</span>
                <nav aria-label="Paper sections" style={{ display: 'grid', gap: '0.45rem', marginTop: '0.8rem' }}>
                  {paper.sections.map((section) => (
                    <a key={section.heading} href={`#${slugify(section.heading)}`}>{section.heading}</a>
                  ))}
                </nav>
                <Link className="btn btn-primary btn-sm" href="/book-consultation" style={{ marginTop: '1.2rem', width: '100%' }}>
                  {paper.cta} <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </aside>

            <div className="paper-body">
              <div className="paper-abstract panel">
                <span className="eyebrow">Abstract</span>
                <p>{paper.abstract}</p>
              </div>

              {paper.sections.map((section) => (
                <section key={section.heading} id={slugify(section.heading)} className="paper-section">
                  <h2>{section.heading}</h2>
                  {section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                  {section.callout && <blockquote className="paper-callout">{section.callout}</blockquote>}
                  {section.steps && (
                    <ol className="paper-steps">
                      {section.steps.map((step) => (
                        <li key={step.title}>
                          <strong>{step.title}</strong>
                          <p>{step.text}</p>
                        </li>
                      ))}
                    </ol>
                  )}
                </section>
              ))}

              <div className="paper-disclaimer">
                <ShieldCheck size={18} aria-hidden="true" />
                <p>
                  Jyotish is an interpretive and reflective practice. This research does not replace
                  licensed medical, legal, financial or mental-health advice, and no outcome is guaranteed.
                </p>
              </div>

              <div className="paper-next">
                <span className="eyebrow">Continue Exploring</span>
                <div className="grid grid-2" style={{ marginTop: '0.8rem' }}>
                  {papers.filter((item) => item.slug !== paper.slug).map((item) => (
                    <Link key={item.slug} href={`/research/${item.slug}`} className="panel paper-next-card">
                      <span className="badge badge-gold">{item.number}</span>
                      <h3>{item.title}</h3>
                      <p className="small muted">{item.subtitle}</p>
                      <span className="link-arrow">Read Paper <ArrowRight size={15} aria-hidden="true" /></span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
    </>
  );
}
