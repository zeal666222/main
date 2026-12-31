import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

function inline(text) {
  // Escape-first parsing; no raw HTML is ever injected.
  const parts = String(text).split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={index}>{part.slice(1, -1)}</em>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const href = link[2].startsWith('/') || link[2].startsWith('https://') ? link[2] : '/';
      return <a key={index} href={href} rel="noreferrer">{link[1]}</a>;
    }
    return <span key={index}>{part}</span>;
  });
}

export default function BlogContent({ content }) {
  const lines = String(content || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let paragraph = [];
  let list = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ type: 'p', text: paragraph.join(' ') });
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      blocks.push({ type: 'ul', items: [...list] });
      list = [];
    }
  };

  lines.forEach((raw) => {
    const line = raw.trim();
    if (!line) {
      flushParagraph();
      flushList();
      return;
    }
    if (/^#{2,3}\s+/.test(line)) {
      flushParagraph();
      flushList();
      blocks.push({ type: /^###\s+/.test(line) ? 'h3' : 'h2', text: line.replace(/^#{2,3}\s+/, '') });
      return;
    }
    if (/^[-*•]\s+/.test(line)) {
      flushParagraph();
      list.push(line.replace(/^[-*•]\s+/, ''));
      return;
    }
    flushList();
    paragraph.push(line);
  });
  flushParagraph();
  flushList();

  return (
    <div className="blog-article-body">
      {blocks.map((block, index) => {
        if (block.type === 'h2') return <h2 key={index}>{inline(block.text)}</h2>;
        if (block.type === 'h3') return <h3 key={index}>{inline(block.text)}</h3>;
        if (block.type === 'ul') return <ul key={index}>{block.items.map((item, i) => <li key={i}>{inline(item)}</li>)}</ul>;
        return <p key={index}>{inline(block.text)}</p>;
      })}
      <div className="blog-cta panel">
        <span className="eyebrow">Personal Guidance</span>
        <h3>Ready for clarity on your own chart?</h3>
        <p>Astro Neelabh Shivam Ji reads each horoscope individually — with classical precision, human warmth, and no fear-based predictions.</p>
        <Link className="btn btn-gold" href="/book-consultation">Book a Consultation <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
    </div>
  );
}
