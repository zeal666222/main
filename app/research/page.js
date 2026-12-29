import Link from 'next/link';
import { ArrowRight, BookOpen, FileText, Sparkles } from 'lucide-react';
import { pageMeta } from '@/lib/data';

export const metadata = pageMeta.research;

const papers = [
  {
    id: 'paper-01',
    number: 'Paper 01 · Vol. 2 (2023)',
    title: 'Rahu and Ketu, Desires and Amrit',
    subtitle: 'The Samudra Manthan, Aquarius, and the alignment of desire with dharma',
    keywords: ['2nd house', 'Aquarius (Kumbha)', 'Swarg', 'desires', 'karma', 'eclipses', 'birth & death cycle'],
    abstract:
      'This paper explores the Puranic symbolism of the Samudra Manthan, where Rahu’s intense desire for Amrit shapes his exaltation and 2nd/11th-house dynamics. Ketu, headless yet liberated after tasting Amrit, seeks moksha and higher intuitive truth. The study examines Aquarius (Kumbha) and the 11th house as the bridge between worldly ambition and karmic alignment: when desires are purified by dharma, Rahu elevates material attainment without destabilising the soul’s evolution.',
    method:
      'Traditional Parashari interpretation of the nodal axis, 2nd/11th house themes, Aquarian sign characteristics and the Samudra Manthan symbolism, with practical application to recurring desire and ambition patterns.',
    takeaway:
      'Desire is not the problem; unpure desire becomes a cycle. The chart shows where ambition meets dharma, and where a conscious shift can turn attainment into lasting fulfillment.',
    cta: 'Read the Rahu–Ketu axis in a pending-karma reading'
  },
  {
    id: 'paper-02',
    number: 'Paper 02 · Vol. 2 (2023)',
    title: 'Soul Desire – Atmakaraka in Navansh',
    subtitle: 'A step-by-step Rasi + Navansh (D9) methodology with case-study summaries',
    keywords: ['Atmakaraka', 'Navansh (D9)', 'Rasi', 'soul desire', 'case studies'],
    abstract:
      'This paper presents a practical method for reading the Atmakaraka through Navansh, the ninth-division chart. It walks through Rasi placement, Navansh calculation, interpretation of the soul’s core desire, and how that desire plays out through the primary chart. Case-study summaries show the method applied to recurring career, relationship and purpose patterns.',
    method:
      'Step 1: identify the Atmakaraka. Step 2: locate its Rasi and Navansh. Step 3: read the Navansh lord and sign characteristics. Step 4: connect the pattern to the 10th/1st/9th houses and dashas. Step 5: translate into practical reflection and remedies.',
    takeaway:
      'The soul’s desire is often hidden behind the obvious life story. Navansh gives a finer lens for the purpose the chart is expressing.',
    cta: 'Work through an Atmakaraka reading in a full consultation'
  }
];

export default function ResearchPage() {
  return (
    <>
      <section className="hero" style={{ paddingBottom: '3rem' }}>
        <div className="container">
          <span className="badge badge-gold"><BookOpen size={14} aria-hidden="true" /> Lunar Astro Magazine · Volume 2 (2023) · Research Papers</span>
          <h1 className="display" style={{ marginTop: '1rem' }}>Published Jyotish <em>Research</em></h1>
          <p className="lead">
            Neelabh Shivam Ji’s Lunar Astro papers connect classical symbolism with practical
            interpretation. The focus is clarity: what the chart shows, why the pattern repeats, and
            what can be done with it.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
            <Link className="btn btn-primary" href="/book-consultation">Discuss a Research Theme</Link>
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
                <Link className="btn btn-primary btn-sm" href="/book-consultation" style={{ marginTop: '1.2rem' }}>
                  {paper.cta} <ArrowRight size={16} aria-hidden="true" />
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