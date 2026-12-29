import { NextResponse } from 'next/server';
import { getSupabaseServer } from '@/lib/supabase/server';

const clean = (value, max = 5000) => String(value ?? '').trim().slice(0, max);

export async function POST(request) {
  const supabase = await getSupabaseServer();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: 'Supabase is not configured.' }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const actionType = clean(body.action_type, 80);
  const metadata = body.metadata && typeof body.metadata === 'object' ? body.metadata : {};

  if (!actionType) {
    return NextResponse.json({ ok: false, error: 'action_type is required.' }, { status: 400 });
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();

  const { error } = await supabase.from('user_activities').insert({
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