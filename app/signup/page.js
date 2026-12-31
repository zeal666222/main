'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, Loader2, Sparkles, UserRound } from 'lucide-react';
import { useAuth } from '@/lib/auth';

export default function SignupPage() {
  const { signUp, signInWithGoogle, configured } = useAuth();
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Use a password with at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    const result = await signUp(email, password, fullName);
    setBusy(false);
    if (!result.ok) {
      setError(result.error || 'Unable to create the account.');
      return;
    }
    if (result.needsConfirmation) {
      setNeedsConfirmation(true);
      return;
    }
    router.replace('/dashboard');
  };

  if (needsConfirmation) {
    return (
      <section className="section">
        <div className="container-narrow" style={{ maxWidth: '520px' }}>
          <div className="panel" style={{ padding: 'clamp(1.6rem, 3vw, 2.4rem)', textAlign: 'center' }}>
            <span className="badge badge-gold"><CheckCircle2 size={14} aria-hidden="true" /> Check Your Email</span>
            <h1 className="display" style={{ marginTop: '1rem' }}>Confirm your <em>email</em></h1>
            <p className="muted">
              We sent a confirmation link to <strong>{email}</strong>. Open it on this device or the
              same browser, then return to the client portal.
            </p>
            <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.4rem' }}>
              <Link className="btn btn-primary" href="/dashboard">Open Client Portal</Link>
              <Link className="btn btn-secondary" href="/login">I Have Confirmed</Link>
            </div>
            <p className="tiny muted" style={{ marginTop: '1.4rem' }}>
              No email arrived? Check spam, then use <Link className="link-arrow" href="/contact">Contact</Link> or WhatsApp +91-8736066349.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container-narrow" style={{ maxWidth: '520px' }}>
        <div className="panel" style={{ padding: 'clamp(1.6rem, 3vw, 2.4rem)' }}>
          <div style={{ textAlign: 'center' }}>
            <span className="badge badge-gold"><Sparkles size={14} aria-hidden="true" /> Create Your Account</span>
            <h1 className="display" style={{ marginTop: '1rem' }}>Begin your <em>practice</em></h1>
            <p className="muted">
              A free account saves your birth details, numerology notes and consultation requests in one private place.
            </p>
          </div>

          {!configured && (
            <div className="alert alert-info" style={{ marginTop: '1.2rem' }}>
              Supabase is not configured. Add your project URL and anon key to <code>.env.local</code> to create accounts.
            </div>
          )}

          {error && <div className="alert alert-error" style={{ marginTop: '1rem' }}>{error}</div>}

          <form onSubmit={submit} style={{ marginTop: '1.4rem' }}>
            <div className="form-grid">
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="signup-name">Full Name</label>
                <input
                  id="signup-name"
                  className="input"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                />
              </div>
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="signup-email">Email</label>
                <input
                  id="signup-email"
                  className="input"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="signup-password">Password</label>
                <input
                  id="signup-password"
                  className="input"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <span className="form-hint">At least 8 characters.</span>
              </div>
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="signup-confirm">Confirm Password</label>
                <input
                  id="signup-confirm"
                  className="input"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                />
              </div>
            </div>

            <button className="btn btn-secondary btn-lg btn-block" type="button" disabled={googleBusy || busy} style={{ marginTop: '1.2rem' }} onClick={async () => {
              setError('');
              setGoogleBusy(true);
              const result = await signInWithGoogle();
              if (!result.ok) {
                setGoogleBusy(false);
                setError(result.error || 'Google sign-up needs the Google provider enabled in Supabase Auth.');
              }
            }}>
              {googleBusy ? 'Opening Google…' : 'Sign up with Google'}
            </button>
            <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={busy} style={{ marginTop: '0.7rem' }}>
              {busy ? <><Loader2 size={18} className="spin" aria-hidden="true" /> Creating account…</> : <>Create Free Account <ArrowRight size={18} aria-hidden="true" /></>}
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.2rem', color: 'var(--muted)' }}>
            <UserRound size={16} aria-hidden="true" />
            <span className="tiny">You can book a consultation without an account.</span>
          </div>

          <div className="divider" style={{ margin: '1.4rem 0 1rem', borderTop: '1px solid var(--line-soft)' }} />

          <p style={{ textAlign: 'center', margin: 0 }}>
            Already have an account? <Link className="link-arrow" href="/login">Sign in</Link>.
          </p>

          <p className="tiny muted" style={{ marginTop: '1rem', textAlign: 'center' }}>
            By creating an account you agree to the <Link className="link-arrow" href="/contact">privacy and terms</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}