import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getSupabaseServer, getSupabaseAdmin } from '@/lib/supabase/server';

const clean = (value, max = 5000) => String(value ?? '').trim().slice(0, max);
const LEAD_SOURCES = ['form', 'ai_concierge', 'numerology_tool'];
const USER_TYPES = ['Individual', 'Business Founder', 'Family', 'Other'];

const rateLimit = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const max = 12;
  const entries = (rateLimit.get(ip) || []).filter((time) => now - time < windowMs);
  if (entries.length >= max) {
    rateLimit.set(ip, entries);
    return true;
  }
  entries.push(now);
  rateLimit.set(ip, entries);
  return false;
}

export async function POST(request) {
  const headersList = await headers();
  const ip = headersList.get('x-forwarded-for')?.split(',')[0] || 'unknown';
  if (isRateLimited(ip)) {
    return NextResponse.json({ ok: false, error: 'Too many requests. Please try again shortly.' }, { status: 429 });
  }

  const supabase = await getSupabaseServer();
  const admin = getSupabaseAdmin();
  if (!supabase || !admin) {
    return NextResponse.json({ ok: false, error: 'Supabase is not configured.' }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const fullName = clean(body.full_name, 120);
  const email = clean(body.email, 180).toLowerCase();
  const phone = clean(body.phone, 40) || null;
  const dob = clean(body.dob, 20) || null;
  const tob = clean(body.tob, 20) || null;
  const pob = clean(body.pob, 180) || null;

  if (!fullName || !email || !/^[^\s@]+@[^\s@]+$/.test(email)) {
    return NextResponse.json({ ok: false, error: 'A full name and a valid email address are required.' }, { status: 400 });
  }
  if (dob && Number.isNaN(Date.parse(dob))) {
    return NextResponse.json({ ok: false, error: 'Date of birth must be YYYY-MM-DD.' }, { status: 400 });
  }
  if (tob && !/^\d{2}:\d{2}/.test(tob)) {
    return NextResponse.json({ ok: false, error: 'Birth time must be HH:MM.' }, { status: 400 });
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();

  const lead = {
    user_id: user?.id || null,
    full_name: fullName,
    dob,
    tob,
    pob,
    email,
    phone,
    user_type: USER_TYPES.includes(body.user_type) ? body.user_type : 'Individual',
    service_name: clean(body.service_name, 180) || 'General Consultation',
    service_category: clean(body.service_category, 40) || 'individual',
    user_query: clean(body.user_query, 5000) || 'Consultation enquiry',
    chat_transcript: clean(body.chat_transcript, 20000) || null,
    lead_source: LEAD_SOURCES.includes(body.lead_source) ? body.lead_source : 'form',
    status: 'new'
  };

  const { data, error } = await admin.from('leads').insert(lead).select('id, full_name, email, status, created_at').single();

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }

  await admin.from('user_activities').insert({
    user_id: user?.id || null,
    user_email: email,
    action_type: 'lead_create',
    metadata: {
      lead_id: data.id,
      lead_source: lead.lead_source,
      service_name: lead.service_name
    }
  });

  return NextResponse.json({ ok: true, lead: data }, { status: 201 });
}