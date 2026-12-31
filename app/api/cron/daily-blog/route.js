import { NextResponse } from 'next/server';
import { getSupabaseServer } from '@/lib/supabase/server';
import { publishDailyArticle } from '@/lib/blog';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

async function isAuthorized(request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get('authorization') || '';
  const vercelCron = request.headers.get('x-vercel-cron') === '1' || Boolean(request.headers.get('x-vercel-cron'));

  if (cronSecret) {
    if (authHeader === `Bearer ${cronSecret}`) return { ok: true, via: 'cron_secret' };
    if (vercelCron && authHeader === `Bearer ${cronSecret}`) return { ok: true, via: 'vercel_cron' };
  } else if (vercelCron) {
    return { ok: true, via: 'vercel_cron' };
  }

  // Allow an authenticated site admin to trigger or regenerate manually.
  const supabase = await getSupabaseServer();
  if (supabase) {
    const {
      data: { user }
    } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();
      if (profile?.role === 'admin') return { ok: true, via: 'admin' };
    }
  }
  return { ok: false };
}

async function handle(request) {
  const auth = await isAuthorized(request);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const url = new URL(request.url);
  const force = auth.via === 'admin' && url.searchParams.get('force') === 'true';
  const dateParam = auth.via === 'admin' ? url.searchParams.get('date') : null;
  const date = dateParam && !Number.isNaN(Date.parse(dateParam)) ? new Date(dateParam) : new Date();

  try {
    const result = await publishDailyArticle({ date, force });
    return NextResponse.json({
      ok: true,
      via: auth.via,
      created: result.created,
      updated: Boolean(result.updated),
      provider: result.provider,
      slug: result.post?.slug,
      title: result.post?.title,
      published_at: result.post?.published_at
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message || 'Generation failed' }, { status: 500 });
  }
}

export async function GET(request) {
  return handle(request);
}

export async function POST(request) {
  return handle(request);
}
