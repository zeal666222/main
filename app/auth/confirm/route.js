import { NextResponse } from 'next/server';
import { getSupabaseServer } from '@/lib/supabase/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  const code = searchParams.get('code');
  const next = searchParams.get('next') || '/dashboard';

  const supabase = await getSupabaseServer();
  if (!supabase) {
    return NextResponse.redirect(new URL('/login?error=supabase-not-configured', request.url));
  }

  try {
    if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
      if (error) throw error;
    } else if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) throw error;
    } else {
      return NextResponse.redirect(new URL('/login?error=missing_confirmation_link', request.url));
    }
  } catch (error) {
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(error?.message || 'The confirmation link is invalid or has expired.')}`, request.url)
    );
  }

  let destination = next;
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
      if (profile?.role === 'admin') destination = '/admin';
    }
  } catch {
    destination = next;
  }

  return NextResponse.redirect(new URL(destination, request.url));
}