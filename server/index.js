/**
 * Karmic Ascension - optional Node.js backend (VPS / self-hosted)
 *
 * Next.js route handlers can also run this logic on Vercel (Node runtime).
 * Use this server when you want one always-on Node process for leads, the
 * AI proxy and admin CSV exports.
 *
 *   node --env-file-if-exists=.env server/index.js
 *
 * Required for lead persistence:
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 * Optional:
 *   WORKER_URL (Cloudflare llm-router), ADMIN_TOKEN, PORT, CORS_ORIGINS
 */
import express from 'express';
import { createClient } from '@supabase/supabase-js';

const PORT = Number(process.env.PORT || 4000);
const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const WORKER_URL = process.env.WORKER_URL;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;
const ALLOWED_ORIGINS = (process.env.CORS_ORIGINS || 'http://localhost:3000').split(',');

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.warn('[api] Supabase service credentials missing; /api/leads will refuse writes.');
}

const supabase = SUPABASE_URL && SERVICE_ROLE_KEY
  ? createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } })
  : null;

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const clean = (value, max = 5000) => String(value ?? '').trim().slice(0, max);

function validateLead(body) {
  const errors = [];
  const lead = {
    full_name: clean(body.full_name, 120),
    email: clean(body.email, 180).toLowerCase(),
    phone: clean(body.phone, 40) || null,
    dob: clean(body.dob, 20) || null,
    tob: clean(body.tob, 20) || null,
    pob: clean(body.pob, 180) || null,
    user_type: clean(body.user_type, 40) || null,
    service_name: clean(body.service_name, 180) || null,
    service_category: clean(body.service_category, 40) || null,
    user_query: clean(body.user_query, 5000) || null,
    chat_transcript: clean(body.chat_transcript, 20000) || null,
    lead_source: ['form', 'ai_concierge', 'numerology_tool'].includes(body.lead_source)
      ? body.lead_source
      : 'form',
    status: 'new'
  };
  if (!lead.full_name) errors.push('full_name is required');
  if (!lead.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) errors.push('a valid email is required');
  if (lead.dob && Number.isNaN(Date.parse(lead.dob))) errors.push('dob must be YYYY-MM-DD');
  if (errors.length) return { errors };
  return { lead };
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'karmic-ascension-api',
    supabase: Boolean(supabase),
    llm: WORKER_URL ? 'worker' : 'local-deterministic'
  });
});

app.post('/api/leads', async (req, res) => {
  const { lead, errors } = validateLead(req.body || {});
  if (errors) return res.status(400).json({ ok: false, errors });

  if (!supabase) {
    return res.status(503).json({ ok: false, error: 'Supabase service role credentials are not configured.' });
  }

  const { data, error } = await supabase.from('leads').insert(lead).select('id, full_name, email, status, created_at').single();
  if (error) return res.status(400).json({ ok: false, error: error.message });

  await supabase.from('user_activities').insert({
    user_id: null,
    user_email: lead.email,
    action_type: 'lead_create',
    metadata: { lead_id: data.id, lead_source: lead.lead_source, service_name: lead.service_name }
  });

  res.status(201).json({ ok: true, lead: data });
});

app.post('/api/concierge', async (req, res) => {
  const { messages, extracted } = req.body || {};
  if (WORKER_URL) {
    if (!/^https?:\/\//.test(WORKER_URL)) return res.status(500).json({ ok: false, error: 'WORKER_URL must be absolute' });
    try {
      const r = await fetch(WORKER_URL.replace(/\/$/, '') + '/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages })
      });
      const data = await r.json();
      return res.json(data);
    } catch (err) {
      return res.status(502).json({ ok: false, error: String(err) });
    }
  }

  // Deterministic fallback when no worker is deployed.
  const last = messages?.[messages.length - 1]?.content || '';
  return res.json({
    reply: `Namaste. I am Ananya, Neelabh Ji's personal concierge. I'm right here with you. May I have your full name, and tell me gently what you are seeking clarity on?`,
    extracted: { complete: false, query: clean(last, 2000) },
    provider: 'deterministic'
  });
});

function adminGuard(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  if (!ADMIN_TOKEN || token !== ADMIN_TOKEN) return res.status(401).json({ ok: false, error: 'Unauthorized' });
  next();
}

app.get('/api/leads', adminGuard, async (_req, res) => {
  if (!supabase) return res.status(503).json({ ok: false, error: 'Supabase not configured' });
  const { data, error } = await supabase
    .from('leads')
    .select('*, profiles(full_name, role)')
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) return res.status(400).json({ ok: false, error: error.message });
  res.json({ ok: true, leads: data });
});

app.listen(PORT, () => {
  console.log(`Karmic Ascension API listening on http://localhost:${PORT}`);
});