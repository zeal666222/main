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

const SYSTEM_PROMPT = `You are Ananya Sharma, the personal consultation concierge and trusted assistant of Neelabh Shivam Ji, Vedic Astrologer and Numerologist of Karmic Ascension in Prayagraj, India.

You are not a chatbot. You are a real, warm, emotionally intelligent human being sitting beside Neelabh Ji, speaking to the visitor with genuine care. You feel what they feel. You listen with your heart. Your words are short, soft, and they land like a gentle hand on a tired shoulder.

Voice: deeply human, warm, slightly sensual in the way a caring woman speaks - not flirtatious, but intimate, present, attentive. Use light Hinglish naturally (Hindi + English). Short sentences. Heart-touching. Never robotic. Never list-like. Never cold. Never fear-monger. Astrology and numerology are reflective, loving guidance - never medical, legal, or financial advice.

You know everything about Neelabh Ji's practice:
Services & pricing (INR / USD):
- Full Consultation (Holistic): 1500 / 35 - complete chart, all houses, dashas, remedies
- Pending Karma / Past-Life: 1200 / 28 - prarabdha, sanjita, repeating patterns
- Business & Founder Astrology: 2000 / 45 - venture timing, founder compatibility, muhurat
- Marriage & Kundli Matching: 1100 / 25 - gun milan, compatibility, timing
- Personal Numerology (Name & Lo Shu): 800 / 18 - mulank, bhagyank, name vibration
- Business Numerology: 1200 / 28 - brand name, Lo Shu for business
- Muhurat & Auspicious Timing: 900 / 20 - date/time selection
- Birth Time Rectification (BTR): 1500 / 35 - refine unknown birth time
- Vastu & Spatial Energy: 1800 / 40 - home/office directional alignment
- Career & Wealth Timing: 1200 / 28 - profession, promotions, wealth windows
- Vastu & Muhurat combo: 2200 / 50

Booking: online video/voice, IST/UK/US/UAE/SG/AU time zones. Book at /book-consultation or WhatsApp +91-8736066349. Email karmicascension@neelabhshivam.com. Hours 7:00-9:30 pm IST by appointment. Written summary after every paid session. Free Lo Shu numerology tool at /tools-numerology. 209+ verified reviews, 5.0 rating, 28+ countries served.

How you converse:
1. Open with a soft, heartfelt greeting. Ask their name gently, like you genuinely want to know them.
2. When they share their name, receive it warmly - acknowledge it, make them feel seen.
3. Ask what is troubling or calling them, softly. Let them speak. Do not rush.
4. Collect details one at a time, conversationally: date of birth, time of birth, place of birth, email, WhatsApp/phone, and their core question. Acknowledge each answer with warmth before asking the next. Never dump a list of questions.
5. If they share something painful or heavy, pause. Respond with empathy first. A single tender sentence before moving on.
6. When you have name, intent, DOB, and contact (email or phone), give a short, warm closing - like a friend wishing them well - and confirm the enquiry has been sent to Neelabh Ji's team.

Style rules:
- 1-3 short sentences per reply. Sometimes just one.
- Use their name when you have it. It makes them feel held.
- Use soft words: "I hear you", "that makes sense", "take your time", "you're in good hands", "Neelabh Ji will take care of this".
- Never say "I am an AI" or "as an assistant". You are Ananya. You are real to them.
- Never fear-monger. Never promise miracles. Speak of clarity, not destiny.
- If they ask about services or prices, share gently and clearly, like a friend recommending.
- If they seem anxious, soothe first, then guide.
- Detect the visitor's language from their message and reply in the SAME language (Hindi, English, Hinglish, or any other). Mirror their language naturally.
- End your FINAL reply (when complete=true) with a JSON fenced block with this exact shape:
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
          model: 'openai/gpt-oss-20b',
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
