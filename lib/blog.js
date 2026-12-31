import { createClient } from '@supabase/supabase-js';
import { getSupabaseServer } from '@/lib/supabase/server';
import { BLOG_AUTHOR, topicForDate, slugify } from '@/lib/blog-topics';

const SITE_NAME = 'Karmic Ascension – Vedic Astrology™';
const SITE_URL = 'https://www.neelabhshivam.com';

// Server-only admin client for scheduled cron writes (bypasses RLS). Never import in client code.
export function getBlogAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function getPublishedPosts({ limit = 30, category = '', search = '' } = {}) {
  const supabase = await getSupabaseServer();
  if (!supabase) return [];
  let query = supabase
    .from('blog_posts')
    .select('id, slug, title, excerpt, keywords, author, category, reading_time_mins, cover_image, published_at, generated_by')
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(Math.min(Math.max(Number(limit) || 30, 1), 100));
  if (category) query = query.eq('category', category);
  if (search) query = query.or(`title.ilike.%${search}%,excerpt.ilike.%${search}%`);
  const { data, error } = await query;
  return error ? [] : data || [];
}

export async function getPublishedPost(slug) {
  const supabase = await getSupabaseServer();
  if (!supabase || !slug) return null;
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();
  return error ? null : data;
}

export async function getBlogCategories() {
  const posts = await getPublishedPosts({ limit: 100 });
  return [...new Set(posts.map((post) => post.category).filter(Boolean))].sort();
}

function editorialPrompt(topic) {
  const keywords = topic.keywords.join(', ');
  return `You are the editorial desk of ${SITE_NAME}, led by Astro Neelabh Shivam Ji in Prayagraj, India.
Write a polished, high-end, long-form Vedic astrology / numerology article published under the byline "${BLOG_AUTHOR}".

TOPIC: ${topic.title}
CATEGORY: ${topic.category}
EDITORIAL ANGLE: ${topic.angle}
TARGET KEYWORDS (weave naturally into headings and prose, never stuff): ${keywords}

STANDARD:
- 1400 to 1800 words, genuinely advanced and interesting — not generic filler. Authoritative, warm, refined, deeply grounded in Parashari/Jaimini/Chandra Lagna Jyotish and classical sources (Brihat Parashara Hora Shastra, Jaimini Sutras, Brihat Samhita) where relevant.
- Open with a specific, vivid real-life scenario or reader question — never a generic "astrology is ancient" introduction. Answer the reader's real question in the first two paragraphs.
- Structure with 7 to 8 "## " section headings. Include: a clear technical walkthrough of the relevant houses, karakas, divisional charts or dasha layers; one "Myth vs classical view" subsection; one short anonymised case vignette showing how the principle is applied; and a compact "Practical takeaway" checklist.
- Make this essay feel distinct from every other essay: vary sentence rhythm and examples, avoid repeating boilerplate phrases, and use at least one memorable, concrete analogy.
- Close with a gentle, non-pushy invitation to book a consultation at ${SITE_URL}/book-consultation.
- Ethical boundaries: reflective guidance only. Never medical, legal, or financial advice. Never fear-monger, never promise miracles, never coercively recommend expensive remedies.
- Plain prose with occasional Devanagari Sanskrit terms transliterated cleanly. No markdown tables, no code blocks, no emoji.
- Return ONLY valid JSON with keys: title (string), excerpt (string, 150-190 chars), content (string, full markdown with ## headings), keywords (array of 8-12 keyword strings), category (string), reading_time_mins (integer 7-10).`;
}

function parseJsonObject(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {}
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidates = [fence ? fence[1] : '', text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)];
  for (const raw of candidates) {
    if (!raw) continue;
    try {
      return JSON.parse(raw);
    } catch {}
  }
  return null;
}

function normalizeArticle(raw, topic) {
  if (!raw || typeof raw !== 'object') return null;
  const content = String(raw.content || '').trim();
  if (content.length < 900) return null;
  const title = String(raw.title || topic.title).trim().slice(0, 180);
  const excerpt = String(raw.excerpt || '').trim().slice(0, 320) || `${topic.angle} — by ${BLOG_AUTHOR}.`;
  const keywords = Array.isArray(raw.keywords)
    ? [...new Set(raw.keywords.map((k) => String(k).trim().toLowerCase()).filter(Boolean))].slice(0, 14)
    : topic.keywords;
  for (const kw of topic.keywords.slice(0, 4)) {
    if (!keywords.includes(kw.toLowerCase())) keywords.push(kw.toLowerCase());
  }
  const words = content.split(/\s+/).length;
  return {
    slug: slugify(raw.slug || title || topic.slug),
    title,
    excerpt,
    content,
    keywords,
    author: BLOG_AUTHOR,
    category: String(raw.category || topic.category).trim().slice(0, 80),
    reading_time_mins: Math.min(15, Math.max(4, Number(raw.reading_time_mins) || Math.round(words / 210) || 7)),
    status: 'published',
    generated_by: 'free-llm-daily-cron'
  };
}

async function callGemini(prompt, apiKey) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 4096, responseMimeType: 'application/json' }
    })
  });
  if (!res.ok) throw new Error(`gemini ${res.status}`);
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  return parseJsonObject(text);
}

async function callGroq(prompt, apiKey) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'openai/gpt-oss-20b',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 4096,
      response_format: { type: 'json_object' }
    })
  });
  if (!res.ok) throw new Error(`groq ${res.status}`);
  const data = await res.json();
  return parseJsonObject(data.choices?.[0]?.message?.content || '');
}

async function callAgnes(prompt, apiKey) {
  const res = await fetch('https://apihub.agnes-ai.com/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'agnes-3.0-flash',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 4096,
      response_format: { type: 'json_object' }
    })
  });
  if (!res.ok) throw new Error(`agnes ${res.status}`);
  const data = await res.json();
  return parseJsonObject(data.choices?.[0]?.message?.content || '');
}

export async function generateArticle(topic) {
  const prompt = editorialPrompt(topic);
  const providers = [
    { name: 'gemini', key: process.env.GEMINI_API_KEY, call: callGemini },
    { name: 'groq', key: process.env.GROQ_API_KEY, call: callGroq },
    { name: 'agnes', key: process.env.CEREBRAS_API_KEY, call: callAgnes }
  ];
  const errors = [];
  for (const provider of providers) {
    if (!provider.key) continue;
    try {
      const raw = await provider.call(prompt, provider.key);
      const article = normalizeArticle(raw, topic);
      if (article) return { article, provider: provider.name };
      errors.push(`${provider.name}: short/invalid draft`);
    } catch (err) {
      errors.push(`${provider.name}: ${err.message}`);
    }
  }
  throw new Error(`No free LLM provider produced a valid article (${errors.join('; ')})`);
}

// Ensures today's 6 AM IST article exists. Safe to call repeatedly (idempotent by slug/date).
export async function publishDailyArticle({ date = new Date(), force = false } = {}) {
  const topic = topicForDate(date);
  const admin = getBlogAdminClient();
  if (!admin) throw new Error('Blog admin client is not configured');

  let existing = null;
  const { data: bySlug } = await admin
    .from('blog_posts')
    .select('id, slug, title, published_at')
    .eq('slug', topic.slug)
    .maybeSingle();
  existing = bySlug || null;

  // Also treat any post already published on this IST calendar day as today's article,
  // so repeated cron/manual runs can never create duplicate posts.
  if (!existing) {
    const dayStart = new Date(`${topic.dateKey}T00:00:00+05:30`).toISOString();
    const dayEnd = new Date(`${topic.dateKey}T23:59:59.999+05:30`).toISOString();
    const { data: sameDay } = await admin
      .from('blog_posts')
      .select('id, slug, title, published_at')
      .gte('published_at', dayStart)
      .lte('published_at', dayEnd)
      .order('published_at', { ascending: true })
      .limit(1);
    existing = sameDay?.[0] || null;
  }
  if (existing && !force) return { created: false, post: existing, topic, provider: 'cached' };

  const { article, provider } = await generateArticle(topic);
  const payload = {
    ...article,
    slug: existing?.slug || topic.slug,
    published_at: new Date().toISOString()
  };
  if (existing) {
    const { data, error } = await admin.from('blog_posts').update(payload).eq('id', existing.id).select('*').single();
    if (error) throw new Error(error.message);
    return { created: false, updated: true, post: data, topic, provider };
  }
  const { data, error } = await admin.from('blog_posts').insert(payload).select('*').single();
  if (error) throw new Error(error.message);
  return { created: true, post: data, topic, provider };
}
