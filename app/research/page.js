import Link from 'next/link';
import { ArrowRight, BookOpen, FileText, Sparkles } from 'lucide-react';
import { pageMeta } from '@/lib/data';
import { papers } from '@/lib/research';

export const metadata = pageMeta.research;

export default function ResearchPage() {
  return (
    <>
      <section className="hero" style={{ paddingBottom: '3rem' }}>
        <div className="container">
          <span className="badge badge-gold"><BookOpen size={14} aria-hidden="true" /> Research Desk · 2027 Edition</span>
          <h1 className="display" style={{ marginTop: '1rem' }}>Published Jyotish <em>Research</em></h1>
          <p className="lead">
            Astro Neelabh Shivam Ji’s research connects classical Parashari reasoning with practical
            interpretation. The focus is clarity: what the chart shows, why the pattern repeats, and
            what can be done with it.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
            <Link className="btn btn-primary" href="/research/karmic-threshold-2027">Read the 2027 Monograph</Link>
            <Link className="btn btn-secondary" href="/tools-numerology">Try the Free Numerology Tool</Link>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '0' }}>
        <div className="container">
          <div className="grid grid-2">
            {papers.map((paper) => (
              <article className="service-card" key={paper.id}>
                <span className="badge badge-gold"><FileText size={14} aria-hidden="true" /> {paper.number}</span>
                <h2 style={{ fontSize: 'clamp(1.5rem, 1.2rem + 1vw, 2.1rem)', marginTop: '1rem' }}>{paper.title}</h2>
                <p className="muted" style={{ fontSize: '0.92rem' }}>{paper.subtitle}</p>
                <p>{paper.abstract}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', margin: '1rem 0' }}>
                  {paper.keywords.map((keyword) => <span className="badge" key={keyword}>{keyword}</span>)}
                </div>
                <div style={{ background: 'var(--cream)', border: '1px solid var(--line-soft)', borderRadius: '12px', padding: '1rem', margin: '1rem 0' }}>
                  <strong style={{ color: 'var(--maroon)' }}>Method</strong>
                  <p className="small" style={{ margin: '0.35rem 0 0' }}>{paper.method}</p>
                </div>
                <div style={{ background: 'var(--gold-pale)', border: '1px solid rgba(217,119,6,.35)', borderRadius: '12px', padding: '1rem' }}>
                  <strong style={{ color: 'var(--maroon)' }}>Key takeaway</strong>
                  <p className="small" style={{ margin: '0.35rem 0 0' }}>{paper.takeaway}</p>
                </div>
                <Link className="btn btn-primary btn-sm" href={`/research/${paper.slug}`} style={{ marginTop: '1.2rem' }}>
                  Read Full Paper <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container-wide">
          <div className="grid grid-2" style={{ alignItems: 'center' }}>
            <div>
              <span className="eyebrow">Why Publish</span>
              <h2 className="display">Research keeps the <em>practice honest</em></h2>
              <p>
                Publishing creates a reference point for clients and fellow students. It also holds
                the interpretation to classical reasoning, case consistency and clear language rather
                than dramatic promises.
              </p>
              <ul style={{ paddingLeft: '1.2rem' }}>
                <li>Revisiting the method after client feedback</li>
                <li>Connecting symbolism to lived patterns</li>
                <li>Keeping remedies practical and non-alarmist</li>
                <li>Respecting the Guru-Parampara lineage</li>
              </ul>
            </div>
            <div className="panel" style={{ padding: '1.8rem' }}>
              <Sparkles size={30} color="var(--gold)" aria-hidden="true" />
              <h3 style={{ marginTop: '1rem' }}>A note on interpretation</h3>
              <p>
                Jyotish is a reflective and interpretive system. The papers and consultations do not
                replace medical, legal or financial advice, and they do not guarantee outcomes.
              </p>
              <Link className="link-arrow" href="/contact#privacy">Read the policies <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-maroon">
        <div className="container center">
          <h2 className="display">Curiosity is <em>worth a conversation</em></h2>
          <p className="lead" style={{ marginInline: 'auto' }}>
            If a research theme connects to a live decision, book a consultation and bring the
            question. The team can map the chart, discuss the relevant symbolism and outline practical
            next steps.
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
