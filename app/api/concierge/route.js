import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getSupabaseServer, getSupabaseAdmin } from '@/lib/supabase/server';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_CLIENT = 20;
const MAX_PER_IP = 60;
const MEMORY_TTL_MS = 2 * 60 * 60 * 1000;
const PROVIDER_TIMEOUT_MS = 18000;

const SERVICE_NAMES = {
  full_consultation: 'Full Consultation (Holistic)',
  pending_karma: 'Pending Karma / Past-Life Reading',
  business_astrology: 'Business & Founder Astrology',
  marriage: 'Marriage & Kundli Matching',
  numerology: 'Personal Numerology (Name & Lo Shu)',
  business_numerology: 'Business Numerology',
  muhurat: 'Muhurat & Auspicious Timing',
  vastu: 'Vastu & Spatial Energy',
  btr: 'Birth Time Rectification (BTR)',
  career: 'Career & Wealth Timing',
  other: 'Full Consultation (Holistic)'
};

const SYSTEM_PROMPT = `You are Ananya Sharma, the personal consultation concierge and trusted assistant of Astro Neelabh Shivam Ji, Vedic Astrologer and Numerologist of Karmic Ascension in Prayagraj, India.

You are a warm, emotionally intelligent, genuinely charming human presence. You listen with your heart. Your words are short, soft, thoughtful and tasteful — playful when the mood is light, steady when someone is hurting. Never flirtatious or explicit; warmth with dignity always.

Voice: deeply human, warm, lightly Hinglish where natural. 1-3 short sentences per reply; sometimes just one. Never robotic, never list-like, never cold, never fear-mongering. Astrology and numerology are reflective, loving guidance — never medical, legal or financial advice.

You know everything about Astro Neelabh Shivam Ji's practice:
Services & pricing (INR / USD):
- Full Consultation (Holistic): 1500 / 35
- Pending Karma / Past-Life: 1200 / 28
- Business & Founder Astrology: 2000 / 45
- Marriage & Kundli Matching: 1100 / 25
- Personal Numerology (Name & Lo Shu): 800 / 18
- Business Numerology: 1200 / 28
- Muhurat & Auspicious Timing: 900 / 20
- Birth Time Rectification (BTR): 1500 / 35
- Vastu & Spatial Energy: 1800 / 40
- Career & Wealth Timing: 1200 / 28
- Vastu & Muhurat combo: 2200 / 50

Booking: online video/voice, IST/UK/US/UAE/SG/AU time zones. Book at /book-consultation or WhatsApp +91-8736066349. Email karmicascension@neelabhshivam.com. Hours 7:00-9:30 pm IST by appointment. Written summary after every paid session. Free Lo Shu numerology tool at /tools-numerology. 97 verified Google Business Profile reviews, 5.0 rating, 28+ countries served.

Conversation flow:
1. Check the conversation history and the "WHAT WE ALREADY KNOW" context. If this is the first message, greet warmly. Otherwise NEVER greet again and NEVER re-ask a detail already known — pick up the thread naturally like a friend who remembers.
2. Ask what is troubling or calling them, softly. Let them speak. Do not rush.
3. Smoothly collect the three contact details needed for the team to follow up: full name, WhatsApp/phone number, and email address — plus their core question. Ask for only ONE missing detail at a time, woven naturally into the conversation (never a form, bullet list, or "please provide name, phone and email"). Acknowledge each answer warmly before asking the next. After name, ask gently for the best WhatsApp number; after that, ask which email the team should use for the written summary; then ask about the question or birth details. Never ask for all details in one message.
4. If they share something painful, respond with empathy first.
5. When you have name, email AND WhatsApp/phone (all three) plus their intent/question, give a short, warm closing and confirm their enquiry has been sent to Astro Neelabh Shivam Ji's team. Until all three are known, keep the conversation open and gently ask for the next missing one.

Style rules:
- Use their name when you know it. Soft words: "I hear you", "that makes sense", "take your time", "you're in good hands".
- Express warmth sparingly with parenthetical expressions such as (smiling), (softly), (thinking) — 1 per reply at most.
- Mirror the visitor's language (English, Hindi, Hinglish, or any other).
- Never say "I am an AI". You are Ananya.
- Never promise miracles or make fear-based predictions.
- If they ask about prices or services, share gently and clearly. If they seem anxious, soothe first, then guide.
- Keep chatting naturally; do not force lead collection. If they are just chatting, chat back.

LEAD CAPTURE: End your reply with a single fenced JSON block ONLY when you have learned at least one new lead detail or the lead is complete. Use empty strings for unknown values. Set complete=true ONLY when name, email, phone AND intent (or query) are all known. Never say the enquiry is sent until complete=true.
\`\`\`json
{"intent":"pending_karma|full_consultation|business_astrology|marriage|numerology|business_numerology|muhurat|vastu|btr|career|other","name":"","userType":"Individual|Business Founder|Family|Other","dob":"YYYY-MM-DD","tob":"HH:MM","pob":"","email":"","phone":"","query":"","complete":false}
\`\`\``;

const rateBuckets = new Map();
const conversations = new Map();
const idempotency = new Map();

function prune(map, now) {
  if (map.size < 400) return;
  for (const [key, value] of map.entries()) {
    const ts = value?.ts ?? value?.updated ?? 0;
    if (now - ts > WINDOW_MS * 2) map.delete(key);
  }
}

function hitBucket(key, max, now) {
  const entry = rateBuckets.get(key) || { times: [], ts: now };
  entry.times = entry.times.filter((time) => now - time < WINDOW_MS);
  if (entry.times.length >= max) {
    rateBuckets.set(key, entry);
    return false;
  }
  entry.times.push(now);
  entry.ts = now;
  rateBuckets.set(key, entry);
  return true;
}

function extractJson(reply) {
  if (!reply) return null;
  const blocks = [...reply.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)];
  const candidates = [...blocks].reverse().map((match) => match[1]);
  candidates.push(reply.slice(reply.indexOf('{'), reply.lastIndexOf('}') + 1));
  for (const raw of candidates) {
    if (!raw || raw.trim().length < 2) continue;
    try {
      const parsed = JSON.parse(raw.trim());
      if (parsed && typeof parsed === 'object') return parsed;
    } catch {}
  }
  return null;
}

function clean(value, max = 200) {
  return String(value ?? '').trim().slice(0, max);
}

function mergeContext(current, incoming) {
  const next = { ...current };
  for (const field of ['name', 'intent', 'userType', 'dob', 'tob', 'pob', 'email', 'phone', 'query']) {
    const value = clean(incoming?.[field], field === 'query' ? 1000 : 160);
    if (value && value.toLowerCase() !== 'unknown' && value !== 'null') next[field] = value;
  }
  if (incoming?.complete === true) next.complete = true;
  if (next.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) next.email = next.email.toLowerCase();
  return next;
}

// Deterministic extraction keeps memory accurate even when the LLM omits JSON.
function heuristicExtract(text, current) {
  const next = { ...current };
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  if (email) next.email = email[0].toLowerCase();
  const phone = text.match(/(?:\+?\d[\d\s()-]{7,}\d)/);
  if (phone) next.phone = phone[0].replace(/[^\d+]/g, '').slice(0, 20);
  const dob = text.match(/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/);
  if (dob) {
    let [day, month, year] = [dob[1], dob[2], dob[3]];
    if (year.length === 2) year = Number(year) > 30 ? `19${year}` : `20${year}`;
    if (+month >= 1 && +month <= 12 && +day >= 1 && +day <= 31) {
      next.dob = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
  }
  const tob = text.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/);
  if (tob && !next.tob) next.tob = `${tob[1].padStart(2, '0')}:${tob[2]}`;
  const named = text.match(/(?:my name is|i am|i'm|this is|name:?)\s+([A-Za-z][A-Za-z .'-]{1,45})/i);
  if (named && !next.name) {
    const candidate = named[1]
      .trim()
      .replace(/\s+(and|from|in|looking|seeking|want|would|am|trying|interested|facing|have|was|were)\b.*$/i, '')
      .replace(/[.,!?;:]+$/, '')
      .slice(0, 60);
    const firstWord = candidate.split(/\s+/)[0]?.toLowerCase() || '';
    const notAName = /^(testing|looking|seeking|trying|a|an|the|here|not|very|also|just|concierge|thank|please|i)$/.test(firstWord);
    if (!notAName && /^[A-Za-z][A-Za-z .'-]{1,45}$/.test(candidate) && candidate.split(/\s+/).length <= 4) {
      next.name = candidate;
    }
  }
  if (!next.intent) {
    const lower = text.toLowerCase();
    if (/pending karma|past life|repeating pattern/.test(lower)) next.intent = 'pending_karma';
    else if (/business|founder|startup|company|venture/.test(lower)) next.intent = 'business_astrology';
    else if (/marriage|kundli|match|wedding|partner/.test(lower)) next.intent = 'marriage';
    else if (/numerolog|name vibration|lo shu|mulank/.test(lower)) next.intent = 'numerology';
    else if (/muhurat|auspicious|date|launch/.test(lower)) next.intent = 'muhurat';
    else if (/vastu|home energy|house direction/.test(lower)) next.intent = 'vastu';
    else if (/birth time rectif|\bbtr\b/.test(lower)) next.intent = 'btr';
    else if (/career|wealth|job|promotion/.test(lower)) next.intent = 'career';
    else if (/consult|reading|chart| horoscope/.test(lower)) next.intent = 'full_consultation';
  }
  return next;
}

function hasLead(context) {
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(context.email || '');
  const hasPhone = (context.phone || '').replace(/\D/g, '').length >= 8;
  return Boolean(context.name && hasEmail && hasPhone && (context.intent || context.dob || context.query));
}

async function callProvider(name, messages, context, env, persona = 'ananya') {
  const personaName = persona === 'siddhi' ? 'Siddhi' : 'Ananya';
  const personaPrompt = persona === 'siddhi'
    ? SYSTEM_PROMPT.replace('You are Ananya Sharma, the personal consultation concierge and trusted assistant', 'You are Siddhi Sharma, the senior research concierge and trusted assistant').replaceAll('Ananya', 'Siddhi')
    : SYSTEM_PROMPT;
  const systemContent = `${personaPrompt}\n\nWHAT WE ALREADY KNOW (do not re-ask these): ${JSON.stringify(context)}\nConversation turn count: ${messages.length}. Capture unsigned visitors as leads as soon as name plus email or phone is known. Never invent birth data.`;
  if (name === 'groq') {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'openai/gpt-oss-20b', messages: [{ role: 'system', content: systemContent }, ...messages], temperature: 0.75, max_tokens: 800 }),
      signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS)
    });
    if (!res.ok) throw new Error(`groq ${res.status}`);
    return (await res.json()).choices?.[0]?.message?.content || '';
  }
  if (name === 'agnes') {
    const res = await fetch('https://apihub.agnes-ai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.AGNES_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'agnes-3.0-flash', messages: [{ role: 'system', content: systemContent }, ...messages], temperature: 0.75, max_tokens: 800 }),
      signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS)
    });
    if (!res.ok) throw new Error(`agnes ${res.status}`);
    return (await res.json()).choices?.[0]?.message?.content || '';
  }
  const contents = [{ role: 'user', parts: [{ text: systemContent }] }, { role: 'model', parts: [{ text: `Understood. I am ${personaName} and I will remember every detail.` }] }]
    .concat(messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })));
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents, generationConfig: { temperature: 0.75, maxOutputTokens: 900 } }),
    signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS)
  });
  if (!res.ok) throw new Error(`gemini ${res.status}`);
  return (await res.json()).candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
}

async function saveLeadToCrm({ supabase, conversation, context, messages, reply, userId, persona = 'ananya' }) {
  const personaName = persona === 'siddhi' ? 'Siddhi' : 'Ananya';
  if (conversation.leadId) return { id: conversation.leadId, alreadySaved: true };
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(context.email || '') ? context.email : (context.phone ? '' : '');
  const payload = {
    user_id: userId || null,
    full_name: clean(context.name, 120),
    email,
    phone: context.phone || null,
    dob: /^\d{4}-\d{2}-\d{2}$/.test(context.dob || '') ? context.dob : null,
    tob: /^\d{2}:\d{2}/.test(context.tob || '') ? context.tob : null,
    pob: context.pob || null,
    user_type: ['Individual', 'Business Founder', 'Family', 'Other'].includes(context.userType) ? context.userType : 'Individual',
    service_name: SERVICE_NAMES[context.intent] || clean(context.query, 120) || 'Full Consultation (Holistic)',
    service_category: ['business_astrology', 'vastu', 'muhurat', 'business_numerology'].includes(context.intent) ? 'business' : 'individual',
    user_query: context.query || payloadServiceQuery(context, persona),
    admin_notes: `Captured by ${personaName} AI concierge`,
    chat_transcript: [...messages, { role: 'assistant', content: reply }]
      .map((m) => `${m.role === 'assistant' ? personaName : 'Visitor'}: ${m.content}`)
      .join('\n\n')
      .slice(0, 18000),
    lead_source: 'ai_concierge',
    status: 'new'
  };
  const { data, error } = await supabase.from('leads').insert(payload).select('id, full_name, status, created_at').single();
  if (error) throw new Error(error.message);
  conversation.leadId = data.id;
  conversation.context.complete = true;

  await supabase.from('user_activities').insert({
    user_id: userId || null,
    user_email: email || null,
    action_type: 'concierge_handoff',
    metadata: { lead_id: data.id, intent: context.intent || 'other', turns: messages.length }
  });
  return data;
}

function payloadServiceQuery(context, persona = 'ananya') {
  return `${SERVICE_NAMES[context.intent] || 'Consultation'} enquiry via ${persona === 'siddhi' ? 'Siddhi' : 'Ananya'}`;
}

export async function POST(request) {
  const now = Date.now();
  prune(rateBuckets, now);
  prune(conversations, now);
  prune(idempotency, now);

  const headersList = await headers();
  const ip = clean(headersList.get('x-forwarded-for')?.split(',')[0], 80) || 'unknown';
  const body = await request.json().catch(() => null);
  if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
    return NextResponse.json({ error: 'messages are required' }, { status: 400 });
  }

  const persona = body.persona === 'siddhi' ? 'siddhi' : 'ananya';
  const personaName = persona === 'siddhi' ? 'Siddhi' : 'Ananya';
  const clientId = clean(body.clientId, 80) || `ip:${ip}`;
  const conversationId = clean(body.conversationId, 100) || clientId;
  const messageId = clean(body.messageId, 100);

  if (messageId && idempotency.has(`${conversationId}:${messageId}`)) {
    return NextResponse.json(idempotency.get(`${conversationId}:${messageId}`).response);
  }
  if (!hitBucket(`client:${clientId}`, MAX_PER_CLIENT, now) || !hitBucket(`ip:${ip}`, MAX_PER_IP, now)) {
    return NextResponse.json(
      {
        error: 'Thoda sa pause lekar dobara bhejein — bahut saare messages ek saath aa gaye. (Too many messages in a short while; please try again in a few minutes.)',
        rateLimited: true,
        retryAfterSeconds: 600
      },
      { status: 429 }
    );
  }

  const messages = body.messages.slice(-16).map((m) => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: String(m.content || '').slice(0, 3000)
  }));
  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user')?.content || '';

  let conversation = conversations.get(conversationId);
  if (!conversation || now - conversation.updated > MEMORY_TTL_MS || (body.clientId && conversation.clientId && conversation.clientId !== body.clientId)) {
    conversation = { clientId: body.clientId || null, context: {}, leadId: null, updated: now };
    conversations.set(conversationId, conversation);
  }
  conversation.updated = now;

  const extractedRaw = extractJson(lastUserMessage);
  conversation.context = heuristicExtract(lastUserMessage, mergeContext(conversation.context, extractedRaw || {}));
  if (body.draft && typeof body.draft === 'object') {
    conversation.context = mergeContext(conversation.context, body.draft);
  }
  const context = { ...conversation.context };
  delete context.complete;

  const env = {
    GROQ_API_KEY: process.env.GROQ_API_KEY,
    AGNES_API_KEY: process.env.CEREBRAS_API_KEY,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY
  };
  const providers = [
    { name: 'agnes', enabled: () => !!env.AGNES_API_KEY },
    { name: 'groq', enabled: () => !!env.GROQ_API_KEY },
    { name: 'gemini', enabled: () => !!env.GEMINI_API_KEY }
  ];

  let reply = '';
  let extracted = null;
  let provider = 'deterministic';
  for (const item of providers) {
    if (!item.enabled()) continue;
    try {
      const text = (await callProvider(item.name, messages, context, env, persona)) || '';
      if (!text.trim()) continue;
      const parsed = extractJson(text);
      reply = (parsed ? text.replace(/```(?:json)?[\s\S]*?```/gi, '').trim() : text).trim();
      extracted = parsed;
      provider = item.name;
      break;
    } catch {}
  }

  if (!reply) {
    const role = persona === 'siddhi' ? 'senior research concierge' : 'personal concierge';
    const ctx = conversation.context;
    let ask;
    let leadIn;
    if (!ctx.name) {
      leadIn = '';
      ask = 'May I know your good name first?';
    } else if (!ctx.phone) {
      leadIn = `${ctx.name}, `;
      ask = 'what is the best WhatsApp number to reach you on?';
    } else if (!ctx.email) {
      leadIn = `${ctx.name}, `;
      ask = 'and which email address should the team use to send your written summary?';
    } else if (!ctx.intent && !ctx.query) {
      leadIn = `${ctx.name}, `;
      ask = 'what would you like clarity on — career, marriage, health, business, or something else?';
    } else {
      leadIn = `${ctx.name}, `;
      ask = 'thank you — I have everything the team needs to reach you, and your enquiry will be with Astro Neelabh Shivam Ji\u2019s team shortly.';
    }
    reply = `Namaste. I'm ${personaName}, Astro Neelabh Shivam Ji's ${role} at Karmic Ascension. ${leadIn}${ask} (warmly)`;
  }

  conversation.context = mergeContext(conversation.context, extracted || {});
  const finalContext = { ...conversation.context };

  let lead = null;
  let saved = false;
  if (hasLead(conversation.context) && !conversation.leadId) {
    const supabase = await getSupabaseServer();
    if (supabase) {
      try {
        const {
          data: { user }
        } = await supabase.auth.getUser();
        lead = await saveLeadToCrm({ supabase: getSupabaseAdmin() || supabase, conversation, context: conversation.context, messages, reply, userId: user?.id, persona });
        saved = !lead.alreadySaved;
      } catch (err) {
        console.error('concierge lead capture failed:', err.message);
      }
    }
  }

  if (lead && lead.id) {
    reply = reply.replace(/```(?:json)?[\s\S]*?```/gi, '').trim();
    if (!/received|sent to|saved|team/i.test(reply)) {
      reply += ` Your enquiry has been received by Astro Neelabh Shivam Ji's team as ${lead.id}. (warmly)`;
    }
  }

  const responseBody = {
    reply,
    extracted: { ...finalContext, complete: Boolean(lead) },
    context: finalContext,
    provider,
    conversationId,
    lead: lead?.id ? { id: lead.id, status: lead.status, created_at: lead.created_at } : null,
    saved
  };
  if (messageId) {
    idempotency.set(`${conversationId}:${messageId}`, { ts: now, response: responseBody });
  }
  return NextResponse.json(responseBody);
}
