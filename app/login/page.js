'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth';

export default function LoginPage() {
  const { signIn, signInWithGoogle, user, profile, loading, configured, refreshProfile } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  useEffect(() => {
    if (user && profile) router.replace(profile.role === 'admin' ? '/admin' : '/dashboard');
  }, [user, profile, router]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const message = new URLSearchParams(window.location.search).get('error');
    if (message) setError(decodeURIComponent(message));
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    const result = await signIn(email, password);
    if (!result.ok) {
      setBusy(false);
      setError(result.error || 'Unable to sign in. Check your email and password.');
      return;
    }
    const nextProfile = await refreshProfile();
    setBusy(false);
    router.replace(nextProfile?.role === 'admin' ? '/admin' : '/dashboard');
  };

  return (
    <section className="section">
      <div className="container-narrow" style={{ maxWidth: '460px' }}>
        <div className="panel" style={{ padding: 'clamp(1.6rem, 3vw, 2.4rem)' }}>
          <div style={{ textAlign: 'center' }}>
            <span className="badge badge-gold"><KeyRound size={14} aria-hidden="true" /> Client Portal</span>
            <h1 className="display" style={{ marginTop: '1rem' }}>Welcome <em>back</em></h1>
            <p className="muted">Sign in to manage your birth vault, saved notes and consultation requests.</p>
          </div>

          {!configured && (
            <div className="alert alert-info" style={{ marginTop: '1.2rem' }}>
              Supabase is not configured. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code> to enable accounts.
            </div>
          )}

          {error && <div className="alert alert-error" style={{ marginTop: '1rem' }}>{error}</div>}

          <form onSubmit={submit} style={{ marginTop: '1.4rem' }}>
            <div className="form-grid">
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="login-email">Email</label>
                <input
                  id="login-email"
                  className="input"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="login-password">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="login-password"
                    className="input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    style={{ paddingRight: '3rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{ position: 'absolute', right: '0.6rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 0, color: 'var(--muted)', cursor: 'pointer' }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', marginTop: '1rem', flexWrap: 'wrap' }}>
              <span className="tiny muted">New password? Ask the team on WhatsApp and we will guide you.</span>
              <span className="tiny muted">Protected by Supabase Auth</span>
            </div>

            <button className="btn btn-secondary btn-lg btn-block" type="button" disabled={googleBusy || busy} style={{ marginTop: '1.2rem' }} onClick={async () => {
              setError('');
              setGoogleBusy(true);
              const result = await signInWithGoogle();
              if (!result.ok) {
                setGoogleBusy(false);
                setError(result.error || 'Google sign-in is not enabled yet. Enable the Google provider in Supabase Auth.');
              }
            }}>
              {googleBusy ? 'Opening Google…' : 'Continue with Google'}
            </button>
            <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={busy} style={{ marginTop: '0.7rem' }}>
              {busy ? <><Loader2 size={18} className="spin" aria-hidden="true" /> Signing in…</> : <>Sign In <ArrowRight size={18} aria-hidden="true" /></>}
            </button>
          </form>

          <div className="divider" style={{ margin: '1.6rem 0 1rem', borderTop: '1px solid var(--line-soft)' }} />

          <p style={{ textAlign: 'center', margin: 0 }}>
            New here? <Link className="link-arrow" href="/signup">Create a free account</Link>.{' '}
            <Link className="tiny link-arrow" href="/book-consultation">Book without an account</Link>.
          </p>

          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', justifyContent: 'center', marginTop: '1.4rem', color: 'var(--muted)' }}>
            <ShieldCheck size={16} aria-hidden="true" />
            <span className="tiny">Your birth data is private and used only for your readings.</span>
          </div>
        </div>

        {loading && <p className="center tiny muted" style={{ marginTop: '1rem' }}>Checking session…</p>}
      </div>
    </section>
  );
}