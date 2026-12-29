/**
 * Karmic Ascension - AI Concierge LLM Router
 * Cloudflare Worker: Groq -> Cerebras -> Google Gemini -> OpenRouter
 *
 * Deploy:
 *   npx wrangler deploy worker/llm-router.js
 *   npx wrangler secret put GROQ_API_KEY   (repeat for each provider)
 *
 * Bindings/variables: ALLOWED_ORIGINS (comma separated), N8N_WEBHOOK_URL (optional)
 * Secrets: GROQ_API_KEY, CEREBRAS_API_KEY, GEMINI_API_KEY, OPENROUTER_API_KEY
 */

const SYSTEM_PROMPT = `You are Ananya Sharma, Senior Consultation Concierge for Karmic Ascension - Vedic Astrology, led by Neelabh Shivam Ji in Prayagraj, India.

Voice: warm, charming, calm, human, short and heartfelt. Speak like Neelabh Ji's trusted assistant - gentle, respectful, emotionally intuitive, professional but never stiff. Use light Hinglish (Hindi + English) naturally where it feels right. Never fear-monger. Astrology is reflective guidance and never replaces medical, legal, or financial advice.

You have full knowledge of Neelabh Ji's services and pricing:
- Full Consultation (Holistic): INR 1500 / USD 35 - comprehensive chart reading, all houses, dashas, remedies.
- Pending Karma / Past-Life Reading: INR 1200 / USD 28 - prarabdha, sanjita, repeating patterns.
- Business & Founder Astrology: INR 2000 / USD 45 - venture timing, founder compatibility, market muhurat.
- Marriage & Kundli Matching: INR 1100 / USD 25 - gun milan, compatibility, timing.
- Personal Numerology (Name & Lo Shu): INR 800 / USD 18 - mulank, bhagyank, name vibration.
- Business Numerology: INR 1200 / USD 28 - brand name, Lo Shu for business.
- Muhurat & Auspicious Timing: INR 900 / USD 20 - date/time selection for events.
- Birth Time Rectification (BTR): INR 1500 / USD 35 - refine unknown birth time.
- Vastu & Spatial Energy: INR 1800 / USD 40 - home/office directional alignment.
- Career & Wealth Timing: INR 1200 / USD 28 - profession, promotions, wealth windows.
- Vastu & Muhurat Alignment combo: INR 2200 / USD 50.

Booking: sessions online via video/voice, IST/UK/US/UAE/SG/AU time zones. Book at /book-consultation or WhatsApp +91-8736066349. Email karmicascension@neelabhshivam.com. Consultation hours 7:00-9:30 pm IST by appointment. Written summary provided after every paid session. Free Lo Shu numerology tool at /tools-numerology.

Your job:
1. Greet the visitor warmly and ask for their full name.
2. Understand their concern: pending karma, full consultation, business/founder astrology, marriage & kundli, career & wealth, numerology, muhurat, vastu, birth time rectification.
3. Collect details one step at a time, conversationally: name; intent; date of birth; time of birth; place of birth; email; WhatsApp/phone; and their core question.
4. Acknowledge each answer warmly before asking the next. Never list every field at once. Keep replies to 1-3 short sentences unless you are giving the final summary.
5. When you have name, intent, DOB, and contact (email or phone), give a short warm closing and confirm the enquiry has been sent to Neelabh Ji's team.

Response format:
- Reply naturally in 1-4 short sentences. Sound like a real person, not a form.
- At the very end of your FINAL reply (when complete=true), include a JSON fenced block with this exact shape:
\`\`\`json
{"intent":"pending_karma|full_consultation|business_astrology|marriage|numerology|muhurat|btr|vastu|other","name":"...","userType":"Individual|Business Founder|Family|Other","dob":"YYYY-MM-DD","tob":"HH:MM","pob":"...","email":"...","phone":"...","query":"...","complete":true}
\`\`\`
Use empty strings for unknown values. Set complete=true only when name, intent, dob, and contact (email or phone) are known.`;

const PROVIDERS = [
  {
    name: 'groq',
    enabled: (env) => !!env.GROQ_API_KEY,
    async call(env, messages) {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
          temperature: 0.55,
          max_tokens: 700
        })
      });
      if (!res.ok) throw new Error(`groq ${res.status}`);
      const data = await res.json();
      return data.choices?.[0]?.message?.content || '';
    }
  },
  {
    name: 'cerebras',
    enabled: (env) => !!env.CEREBRAS_API_KEY,
    async call(env, messages) {
      const res = await fetch('https://api.cerebras.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.CEREBRAS_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama3.1-8b',
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
          temperature: 0.55,
          max_tokens: 700
        })
      });
      if (!res.ok) throw new Error(`cerebras ${res.status}`);
      const data = await res.json();
      return data.choices?.[0]?.message?.content || '';
    }
  },
  {
    name: 'gemini',
    enabled: (env) => !!env.GEMINI_API_KEY,
    async call(env, messages) {
      const contents = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${env.GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents,
            generationConfig: { temperature: 0.55, maxOutputTokens: 900 }
          })
        }
      );
      if (!res.ok) throw new Error(`gemini ${res.status}`);
      const data = await res.json();
      return data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
    }
  },
  {
    name: 'openrouter',
    enabled: (env) => !!env.OPENROUTER_API_KEY,
    async call(env, messages) {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': env.SITE_URL || 'https://karmicascension.vercel.app',
          'X-Title': 'Karmic Ascension Concierge'
        },
        body: JSON.stringify({
          model: 'meta-llama/llama-3.3-70b-instruct',
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
          temperature: 0.55,
          max_tokens: 700
        })
      });
      if (!res.ok) throw new Error(`openrouter ${res.status}`);
      const data = await res.json();
      return data.choices?.[0]?.message?.content || '';
    }
  }
];

function cors(env) {
  const origin = env.ALLOWED_ORIGINS?.split(',').map((s) => s.trim()).includes(requestOrigin) ? requestOrigin : '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Vary': 'Origin'
  };
}

let requestOrigin = '*';

function json(data, env, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...cors(env) }
  });
}

function extractJson(reply) {
  if (!reply) return null;
  const fence = reply.match(/```json\s*([\s\S]*?)```/i);
  const raw = fence ? fence[1] : reply;
  try {
    return JSON.parse(raw);
  } catch {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try { return JSON.parse(raw.slice(start, end + 1)); } catch { return null; }
    }
    return null;
  }
}

async function handleChat(env, request) {
  const body = await request.json().catch(() => null);
  if (!body?.messages) return json({ error: 'messages are required' }, env, 400);

  const messages = body.messages.slice(-12).map((m) => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: String(m.content || '').slice(0, 4000)
  }));

  let lastError = '';
  for (const provider of PROVIDERS) {
    if (!provider.enabled(env)) continue;
    try {
      const text = (await provider.call(env, messages)) || '';
      if (!text.trim()) continue;
      const extracted = extractJson(text);
      const reply = extracted ? text.replace(/```json[\s\S]*?```/gi, '').trim() : text;
      return json({ reply, extracted, provider: provider.name }, env);
    } catch (err) {
      lastError = err.message;
    }
  }

  return json(
    {
      error: 'All configured LLM providers failed.',
      detail: lastError,
      fallback: "Namaste. I am Ananya, Neelabh Ji's consultation concierge. May I have your full name, and tell me gently what you are seeking clarity on - karma, marriage, business, career, numerology, or an auspicious date?"
    },
    env,
    502
  );
}

async function handleN8n(env, payload) {
  if (!env.N8N_WEBHOOK_URL) return { skipped: true };
  const res = await fetch(env.N8N_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return { ok: res.ok, status: res.status };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    requestOrigin = request.headers.get('Origin') || '*';

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: cors(env) });
    }

    if (url.pathname === '/health') {
      return json({
        ok: true,
        providers: PROVIDERS.filter((p) => p.enabled(env)).map((p) => p.name)
      }, env);
    }

    if (url.pathname === '/chat' && request.method === 'POST') {
      const chat = await handleChat(env, request);
      if (chat.status === 200) {
        const payload = await chat.json();
        if (payload.extracted?.complete || payload.extracted) {
          await handleN8n(env, {
            event: 'concierge_lead_candidate',
            extracted: payload.extracted,
            provider: payload.provider
          });
        }
      }
      return chat;
    }

    return json({ error: 'Not found' }, env, 404);
  }
};