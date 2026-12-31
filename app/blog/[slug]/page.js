import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Clock, Feather } from 'lucide-react';
import { getPublishedPost, getPublishedPosts } from '@/lib/blog';
import { BLOG_AUTHOR } from '@/lib/blog-topics';
import BlogContent from '@/components/BlogContent';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) return { title: 'Essay Not Found' };
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://neelabh-shivam.vercel.app';
  return {
    title: post.title,
    description: post.excerpt,
    keywords: Array.isArray(post.keywords) ? post.keywords : [],
    authors: [{ name: post.author || BLOG_AUTHOR }],
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      url: `${siteUrl}/blog/${post.slug}`,
      publishedTime: post.published_at,
      authors: [post.author || BLOG_AUTHOR],
      section: post.category || 'Vedic Astrology'
    }
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();

  const all = await getPublishedPosts({ limit: 30 });
  const related = all.filter((item) => item.slug !== post.slug).slice(0, 3);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://neelabh-shivam.vercel.app';
  const published = Date.parse(post.published_at || '') || Date.now();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.published_at,
    dateModified: post.updated_at || post.published_at,
    author: { '@type': 'Organization', name: post.author || BLOG_AUTHOR },
    publisher: {
      '@type': 'Organization',
      name: 'Karmic Ascension – Vedic Astrology™',
      founder: { '@type': 'Person', name: 'Astro Neelabh Shivam Ji' }
    },
    keywords: Array.isArray(post.keywords) ? post.keywords.join(', ') : '',
    mainEntityOfPage: `${siteUrl}/blog/${post.slug}`
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="blog-hero" style={{ padding: 'clamp(2.6rem, 5vw, 4rem) 0' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <Link href="/blog" className="link-arrow" style={{ color: '#f0ddcf', marginBottom: '1rem', display: 'inline-flex' }}>
            <ArrowLeft size={16} aria-hidden="true" /> Back to the Journal
          </Link>
          <div><span className="badge badge-gold"><Feather size={13} aria-hidden="true" /> {post.category || 'Vedic Astrology'}</span></div>
          <h1 className="display" style={{ marginTop: '1rem' }}>{post.title}</h1>
          <p className="lead">{post.excerpt}</p>
          <div className="blog-card-meta" style={{ color: '#f0ddcf', marginTop: '1.2rem' }}>
            <span><Feather size={13} aria-hidden="true" /> {post.author || BLOG_AUTHOR}</span>
            <span><CalendarDays size={13} aria-hidden="true" /> {new Date(published).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' })}</span>
            <span><Clock size={13} aria-hidden="true" /> {post.reading_time_mins || 6} min read</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: '820px' }}>
          <article className="panel" style={{ padding: 'clamp(1.6rem, 4vw, 2.8rem)' }}>
            <BlogContent content={post.content} />
            {Array.isArray(post.keywords) && post.keywords.length > 0 && (
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: '2rem', paddingTop: '1.2rem', borderTop: '1px solid var(--line)' }}>
                {post.keywords.map((keyword) => <span className="badge" key={keyword}>{keyword}</span>)}
              </div>
            )}
          </article>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section section-cream">
          <div className="container">
            <span className="eyebrow">Continue Reading</span>
            <h2 className="display" style={{ marginBottom: '1.4rem' }}>More from the <em>Journal</em></h2>
            <div className="blog-grid">
              {related.map((item) => (
                <Link className="panel blog-card" href={`/blog/${item.slug}`} key={item.id}>
                  <span className="badge badge-gold"><BookOpen size={13} aria-hidden="true" /> {item.category}</span>
                  <h2>{item.title}</h2>
                  <p className="muted">{item.excerpt}</p>
                  <span className="link-arrow" style={{ marginTop: 'auto' }}>Read Essay <ArrowRight size={15} aria-hidden="true" /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
