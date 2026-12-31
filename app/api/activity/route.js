import { NextResponse } from 'next/server';
import { getSupabaseServer, getSupabaseAdmin } from '@/lib/supabase/server';

const clean = (value, max = 5000) => String(value ?? '').trim().slice(0, max);

const ALLOWED_ACTIONS = new Set([
  'page_view',
  'daily_horoscope',
  'lead_create',
  'concierge_open',
  'concierge_message',
  'concierge_handoff',
  'concierge_clear'
]);

function sanitizeMetadata(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const out = {};
  Object.entries(input).slice(0, 12).forEach(([key, value]) => {
    if (!/^[a-z_][a-z0-9_]{0,39}$/i.test(key)) return;
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      out[key] = typeof value === 'string' ? clean(value, 200) : value;
    }
  });
  return out;
}

export async function POST(request) {
  const supabase = await getSupabaseServer();
  const admin = getSupabaseAdmin() || supabase;
  if (!supabase) {
    return NextResponse.json({ ok: false, error: 'Supabase is not configured.' }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const actionType = clean(body.action_type, 80);
  const metadata = sanitizeMetadata(body.metadata);

  if (!actionType || !ALLOWED_ACTIONS.has(actionType)) {
    return NextResponse.json({ ok: false, error: 'Valid action_type is required.' }, { status: 400 });
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();

  const { error } = await admin.from('user_activities').insert({
    user_id: user?.id || null,
    user_email: user?.email || null,
    action_type: actionType,
    metadata
  });

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}