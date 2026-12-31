'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Phone, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '@/lib/auth';

function isGoogleUser(user) {
  if (!user) return false;
  const provider = user.app_metadata?.provider;
  if (provider === 'google') return true;
  return Array.isArray(user.identities) && user.identities.some((identity) => identity?.provider === 'google');
}

export default function ProfileCompletionPopup() {
  const { user, profile, loading, configured, updateProfile, refreshProfile } = useAuth();
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!configured || loading || !user || !profile) {
      setOpen(false);
      return;
    }
    if (!isGoogleUser(user)) return;
    if (profile.phone && String(profile.phone).trim()) return;
    if (typeof window === 'undefined') return;
    const key = `ka_profile_prompt_${user.id}`;
    if (window.sessionStorage.getItem(key) === 'skipped') return;
    if (window.sessionStorage.getItem(key) === 'done') return;
    setFullName(profile.full_name || user.user_metadata?.full_name || user.user_metadata?.name || '');
    setEmail(profile.email || user.email || '');
    setPhone(profile.phone || '');
    setError('');
    setDone(false);
    setOpen(true);
  }, [configured, loading, user, profile]);

  if (!open) return null;

  const dismiss = (state = 'skipped') => {
    if (user && typeof window !== 'undefined') {
      window.sessionStorage.setItem(`ka_profile_prompt_${user.id}`, state);
    }
    setOpen(false);
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    if (cleanPhone.replace(/\D/g, '').length < 8) {
      setError('Please enter a valid WhatsApp / phone number.');
      return;
    }
    setBusy(true);
    try {
      const result = await updateProfile({
        full_name: cleanName || undefined,
        phone: cleanPhone,
        email: email.trim() || user.email
      });
      if (!result.ok) throw new Error(result.error || 'Unable to save your details.');

      try {
        await fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            full_name: cleanName || profile?.full_name || email.trim() || user.email,
            email: email.trim() || user.email,
            phone: cleanPhone,
            user_type: 'Individual',
            service_name: 'Google Sign-In Profile',
            service_category: 'individual',
            user_query: 'Contact details completed after Google sign-in',
            lead_source: 'form'
          })
        });
      } catch {
        // Profile is already saved; CRM lead sync is best-effort.
      }

      await refreshProfile();
      setDone(true);
      setBusy(false);
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(`ka_profile_prompt_${user.id}`, 'done');
      }
      setTimeout(() => setOpen(false), 1300);
    } catch (err) {
      setBusy(false);
      setError(err.message || 'Unable to save your details.');
    }
  };

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Complete your profile" onClick={() => dismiss('skipped')}>
      <div className="lightbox-content" style={{ maxWidth: '520px', padding: 'clamp(1.4rem, 3vw, 2rem)' }} onClick={(event) => event.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'flex-start' }}>
          <div>
            <span className="badge badge-gold"><ShieldCheck size={14} aria-hidden="true" /> Quick Profile</span>
            <h2 style={{ margin: '0.8rem 0 0.35rem', fontSize: '1.6rem', color: 'var(--maroon)' }}>Welcome! Keep your details ready</h2>
            <p className="small muted" style={{ margin: 0 }}>
              We already have your Google email. Add your name and WhatsApp number so Astro Neelabh Shivam Ji&apos;s team can reach you about consultations and readings.
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => dismiss('skipped')} aria-label="Skip profile form"><X size={18} aria-hidden="true" /></button>
        </div>

        {done ? (
          <div className="alert alert-success" style={{ marginTop: '1.2rem', display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
            <CheckCircle2 size={18} aria-hidden="true" /> Thank you! Your details are saved.
          </div>
        ) : (
          <form onSubmit={submit} style={{ marginTop: '1.2rem' }}>
            <div className="field">
              <label htmlFor="pc-name">Full name</label>
              <input id="pc-name" className="input" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Your full name" />
            </div>
            <div className="field" style={{ marginTop: '0.8rem' }}>
              <label htmlFor="pc-email">Email</label>
              <input id="pc-email" className="input" type="email" value={email} readOnly style={{ background: 'var(--cream)' }} />
            </div>
            <div className="field" style={{ marginTop: '0.8rem' }}>
              <label htmlFor="pc-phone">WhatsApp / Phone number *</label>
              <input id="pc-phone" className="input" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+91 / +44 / +1" required autoFocus />
            </div>
            {error && <div className="alert alert-error" style={{ marginTop: '0.8rem' }}>{error}</div>}
            <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap', marginTop: '1.2rem', alignItems: 'center' }}>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? <><Loader2 size={17} className="spin" aria-hidden="true" /> Saving…</> : <><Phone size={17} aria-hidden="true" /> Save Details</>}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => dismiss('skipped')} disabled={busy}>
                Skip for now
              </button>
            </div>
            <p className="tiny muted" style={{ margin: '0.9rem 0 0' }}>
              You can skip this and add your details anytime from your portal.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
