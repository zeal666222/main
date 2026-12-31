import Link from 'next/link';
import { ArrowRight, BookOpen, CalendarDays, Clock, Feather, Sparkles } from 'lucide-react';
import { getPublishedPosts, getBlogCategories } from '@/lib/blog';
import { BLOG_AUTHOR } from '@/lib/blog-topics';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Vedic Astrology Journal & Blog',
  description: `Daily high-end articles on Vedic astrology, pending karma, Navamsa, muhurat, numerology and founder timing by ${BLOG_AUTHOR} at Karmic Ascension.`,
  keywords: ['Vedic astrology blog', 'Jyotish articles', 'pending karma', 'Navamsa D9', 'numerology', 'muhurat', 'Astro Neelabh Shivam Ji'],
  alternates: { canonical: '/blog' },
  openGraph: {
    type: 'website',
    title: 'Vedic Astrology Journal | Karmic Ascension',
    description: `Thoughtful daily Jyotish essays by ${BLOG_AUTHOR}.`,
    url: '/blog'
  }
};

function formatDate(value) {
  const ts = Date.parse(value || '');
  if (!Number.isFinite(ts)) return '';
  return new Date(ts).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export default async function BlogPage({ searchParams }) {
  const params = await searchParams;
  const activeCategory = String(params?.category || '').slice(0, 80);
  const [posts, categories] = await Promise.all([
    getPublishedPosts({ limit: 100 }),
    getBlogCategories()
  ]);
  const visible = activeCategory ? posts.filter((post) => post.category === activeCategory) : posts;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://neelabh-shivam.vercel.app';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Karmic Ascension Vedic Astrology Journal',
    url: `${siteUrl}/blog`,
    author: { '@type': 'Organization', name: BLOG_AUTHOR },
    blogPost: visible.slice(0, 20).map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      datePublished: post.published_at,
      author: { '@type': 'Organization', name: post.author || BLOG_AUTHOR },
      url: `${siteUrl}/blog/${post.slug}`
    }))
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="blog-hero">
        <div className="container">
          <span className="badge badge-gold"><Feather size={14} aria-hidden="true" /> Editorial Desk · Daily at 6:00 AM IST</span>
          <h1 className="display" style={{ marginTop: '1rem' }}>The Vedic <em>Journal</em></h1>
          <p className="lead" style={{ maxWidth: '760px' }}>
            Considered essays on Jyotish, karma, timing and the living intelligence of the chart — written daily
            by <strong>{BLOG_AUTHOR}</strong> for seekers, founders and families around the world.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <Link className="btn btn-gold" href={visible[0] ? `/blog/${visible[0].slug}` : '/research'}>Read the Latest Essay <ArrowRight size={17} aria-hidden="true" /></Link>
            <Link className="btn btn-secondary" href="/research">Published Research</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', marginBottom: '1.6rem', alignItems: 'center' }}>
            <Link className={`badge ${!activeCategory ? 'badge-gold' : ''}`} href="/blog" style={{ textDecoration: 'none' }}>All Essays ({posts.length})</Link>
            {categories.map((category) => (
              <Link key={category} className={`badge ${activeCategory === category ? 'badge-gold' : ''}`} href={`/blog?category=${encodeURIComponent(category)}`} style={{ textDecoration: 'none' }}>
                {category}
              </Link>
            ))}
          </div>

          {visible.length === 0 ? (
            <div className="panel center" style={{ padding: '2.5rem' }}>
              <Sparkles size={28} color="var(--gold)" aria-hidden="true" />
              <h2 style={{ marginTop: '0.8rem' }}>Today&apos;s editorial is being prepared</h2>
              <p className="muted">New essays publish every morning at 6:00 AM IST. Meanwhile, explore the published research monographs.</p>
              <Link className="btn btn-primary" href="/research" style={{ marginTop: '1rem' }}>Read the Research <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          ) : (
            <div className="blog-grid">
              {visible.map((post) => (
                <Link className="panel blog-card" href={`/blog/${post.slug}`} key={post.id}>
                  <span className="badge badge-gold"><BookOpen size={13} aria-hidden="true" /> {post.category || 'Vedic Astrology'}</span>
                  <h2>{post.title}</h2>
                  <p className="muted">{post.excerpt}</p>
                  <div className="blog-card-meta">
                    <span><CalendarDays size={13} aria-hidden="true" /> {formatDate(post.published_at)}</span>
                    <span><Clock size={13} aria-hidden="true" /> {post.reading_time_mins || 6} min read</span>
                  </div>
                  <span className="link-arrow" style={{ marginTop: '0.9rem' }}>Read Essay <ArrowRight size={15} aria-hidden="true" /></span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-cream">
        <div className="container-wide">
          <div className="grid grid-2" style={{ alignItems: 'center' }}>
            <div>
              <span className="eyebrow">Editorial Standard</span>
              <h2 className="display">Depth without <em>dread</em></h2>
              <p>
                Every essay is written to be useful, classical and calm. We explain the reasoning behind a
                reading — house lordship, divisional strength, dasha sequence and transit layering — and we
                never trade in fear or guaranteed predictions.
              </p>
              <Link className="btn btn-primary" href="/book-consultation">Book a Personal Reading <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
            <div className="panel" style={{ padding: '1.6rem' }}>
              <h3>About the editorial desk</h3>
              <p className="muted">
                <strong>{BLOG_AUTHOR}</strong> is the editorial byline of Karmic Ascension, guided by Astro
                Neelabh Shivam Ji in Prayagraj. Jyotish guidance is reflective and interpretive; it does not
                replace medical, legal or financial advice.
              </p>
              <Link className="link-arrow" href="/about">Meet Astro Neelabh Shivam Ji <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
