'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, Flame, Landmark, Leaf, Loader2, Mountain, Snowflake, Sparkles, Sun, TreeDeciduous, Waves, X } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { whatsappUrl } from '@/lib/utils';

const RASHI = [
  { name: 'Mesha', en: 'Aries', symbol: '♈', element: 'Fire', nature: 'Active', icon: Sun, insight: 'Mars energy favors decisive action; channel it into one clear task today.' },
  { name: 'Vrishabha', en: 'Taurus', symbol: '♉', element: 'Earth', nature: 'Steady', icon: Mountain, insight: 'Patience and practical planning create a stable foundation.' },
  { name: 'Mithuna', en: 'Gemini', symbol: '♊', element: 'Air', nature: 'Social', icon: Sparkles, insight: 'Mercury favors written communication and reviewing details.' },
  { name: 'Karka', en: 'Cancer', symbol: '♋', element: 'Water', nature: 'Protective', icon: Waves, insight: 'Emotional clarity improves; listen before responding.' },
  { name: 'Simha', en: 'Leo', symbol: '♌', element: 'Fire', nature: 'Creative', icon: Flame, insight: 'Recognition arrives through consistent, visible effort.' },
  { name: 'Kanya', en: 'Virgo', symbol: '♍', element: 'Earth', nature: 'Service', icon: Leaf, insight: 'Analytical focus suits accounts, routines and precision work.' },
  { name: 'Tula', en: 'Libra', symbol: '♎', element: 'Air', nature: 'Balanced', icon: Landmark, insight: 'Diplomacy resolves partnership or negotiation questions.' },
  { name: 'Vrishchika', en: 'Scorpio', symbol: '♏', element: 'Water', nature: 'Intense', icon: Flame, insight: 'Deep study brings clarity to a long-term goal.' },
  { name: 'Dhanu', en: 'Sagittarius', symbol: '♐', element: 'Fire', nature: 'Expansive', icon: TreeDeciduous, insight: 'Jupiter encourages mentoring, generosity and wider perspective.' },
  { name: 'Makara', en: 'Capricorn', symbol: '♑', element: 'Earth', nature: 'Disciplined', icon: Mountain, insight: 'Saturn rewards patient execution and structured commitments.' },
  { name: 'Kumbha', en: 'Aquarius', symbol: '♒', element: 'Air', nature: 'Collective', icon: Sparkles, insight: 'Collaborative networks open a fresh conversation or opportunity.' },
  { name: 'Meena', en: 'Pisces', symbol: '♓', element: 'Water', nature: 'Intuitive', icon: Waves, insight: 'Pair heightened intuition with grounded schedules and follow-through.' }
];

const ELEMENT_COLORS = {
  Fire: '#9b111e',
  Earth: '#8a5a2b',
  Air: '#1d4ed8',
  Water: '#0f766e'
};

function dailyVariation(index, dayOfMonth) {
  const variations = [
    'Keep the emphasis on steady effort; a small consistent step is more useful than a dramatic overhaul.',
    'Use the day to clarify one priority and let the other details wait.',
    'A conversation or written review may reveal a useful angle; keep it calm and specific.',
    'Protect your energy by pacing the day and avoiding unnecessary conflicts.',
    'Finish an open loop if it is simple; otherwise schedule it for tomorrow.'
  ];
  return variations[(index + dayOfMonth) % variations.length];
}

export default function ToolsHoroscopePage() {
  const { user, profile } = useAuth();
  const [selected, setSelected] = useState(null);
  const [logged, setLogged] = useState(false);
  const [leadCaptured, setLeadCaptured] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [pendingRashi, setPendingRashi] = useState(null);
  const [gateForm, setGateForm] = useState({ name: '', email: '', phone: '' });
  const [gateBusy, setGateBusy] = useState(false);
  const [gateError, setGateError] = useState('');
  const today = new Date();
  const dateLabel = today.toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  const dayOfMonth = today.getDate();

  useEffect(() => {
    setGateForm((current) => ({
      name: current.name || profile?.full_name || user?.user_metadata?.full_name || '',
      email: current.email || profile?.email || user?.email || '',
      phone: current.phone || profile?.phone || ''
    }));
  }, [profile, user]);

  const showRashi = async (rashi) => {
    setSelected(rashi);
    setLogged(false);
    try {
      const response = await fetch('/api/activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action_type: 'daily_horoscope',
          metadata: {
            rashi: rashi.name,
            rashi_en: rashi.en,
            date: today.toISOString().slice(0, 10),
            source: 'tools-horoscope'
          }
        })
      });
      setLogged(response.ok);
    } catch {
      setLogged(false);
    }
  };

  const selectRashi = async (rashi) => {
    if (leadCaptured) {
      await showRashi(rashi);
      return;
    }
    setPendingRashi(rashi);
    setGateError('');
    setGateOpen(true);
  };

  const unlockRashi = async (event) => {
    event.preventDefault();
    setGateError('');
    const rashi = pendingRashi || selected || RASHI[0];
    if (!gateForm.name.trim() || !gateForm.email.trim() || gateForm.phone.trim().replace(/\D/g, '').length < 8) {
      setGateError('Please enter your full name, email address and WhatsApp/phone number to unlock the free reading.');
      return;
    }
    setGateBusy(true);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: gateForm.name.trim(),
          email: gateForm.email.trim(),
          phone: gateForm.phone.trim(),
          user_type: 'Individual',
          service_name: 'Free Daily Rashi Reading',
          service_category: 'individual',
          user_query: `Free daily rashi reading for ${rashi.name} (${rashi.en})`,
          lead_source: 'numerology_tool'
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Unable to save your details. Please try again.');
      setLeadCaptured(true);
      setGateOpen(false);
      await showRashi(rashi);
    } catch (err) {
      setGateError(err.message || 'Unable to save your details.');
    } finally {
      setGateBusy(false);
    }
  };

  const active = selected || RASHI[0];

  return (
    <>
      <section className="hero" style={{ paddingBottom: '3rem' }}>
        <div className="container">
          <span className="badge badge-gold"><CalendarDays size={14} aria-hidden="true" /> Daily Vedic Rashi &amp; Transit Insights</span>
          <h1 className="display" style={{ marginTop: '1rem' }}>Today’s <em>Rashi</em> Guidance</h1>
          <p className="lead">
            A bright, practical daily read for the twelve rashis. Select a sign to see its insight
            and log the reading to your activity feed. This is reflective guidance, not a prediction
            of events.
          </p>
          <p className="small muted" style={{ marginTop: '1rem' }}>{dateLabel} · Prayagraj reference</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '0' }}>
        <div className="container">
          <div className="grid grid-3">
            {RASHI.map((rashi, index) => {
              const Icon = rashi.icon;
              const activeRashi = selected?.name === rashi.name;
              return (
                <button
                  key={rashi.name}
                  type="button"
                  className={`rashi-card ${activeRashi ? 'active' : ''}`}
                  onClick={() => selectRashi(rashi)}
                  style={{ borderColor: activeRashi ? 'var(--gold)' : undefined }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'flex-start' }}>
                    <div>
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--crimson)', lineHeight: 1 }}>{rashi.symbol}</span>
                      <h3 style={{ margin: '0.4rem 0 0' }}>{rashi.name} <span className="tiny muted">{rashi.en}</span></h3>
                    </div>
                    <Icon size={24} color={ELEMENT_COLORS[rashi.element]} aria-hidden="true" />
                  </div>
                  <p className="small" style={{ margin: '0.8rem 0 0' }}>{rashi.insight}</p>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.8rem' }}>
                    <span className="badge">{rashi.element}</span>
                    <span className="badge badge-muted">{rashi.nature}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="panel" style={{ marginTop: '1.8rem', padding: 'clamp(1.4rem, 2vw, 2rem)' }}>
            <div className="grid grid-2" style={{ alignItems: 'start' }}>
              <div>
                <span className="eyebrow">Your Selection</span>
                <h2 style={{ fontSize: 'clamp(1.6rem, 1.2rem + 1.2vw, 2.2rem)' }}>
                  {active.name} <span className="tiny muted">({active.en})</span>
                </h2>
                <p>{active.insight} {dailyVariation(RASHI.findIndex((r) => r.name === active.name), dayOfMonth)}</p>
                <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                  <LinkOrBook />
                  <a className="btn btn-secondary" href={whatsappUrl(`Daily Rashi reading for ${active.name} (${active.en}) on ${dateLabel}.`)} target="_blank" rel="noreferrer">
                    <Sparkles size={18} aria-hidden="true" /> Share on WhatsApp
                  </a>
                </div>
                <p className="tiny muted" style={{ marginTop: '1rem' }}>
                  {logged ? 'This reading was logged to your activity feed for CRM follow-up.' : 'Select any rashi card to log the reading.'}
                </p>
              </div>
              <div className="kpi-card" style={{ background: 'var(--cream)' }}>
                <span className="label">Daily Focus</span>
                <span className="value" style={{ fontSize: '1.6rem' }}>{active.nature}</span>
                <p className="small" style={{ margin: '0.5rem 0 0' }}>
                  Element: {active.element} · {active.insight}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-maroon">
        <div className="container center">
          <h2 className="display">A reading is <em>more useful with context</em></h2>
          <p className="lead" style={{ marginInline: 'auto' }}>
            For a full chart, dasha timing or a specific decision, book a consultation and bring your
            birth details and the question on your mind.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <LinkOrBook primary />
            <a className="btn btn-secondary btn-lg" href="/packages-pricing">View Packages</a>
          </div>
        </div>
      </section>

      {gateOpen && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Unlock free rashi reading" onClick={() => setGateOpen(false)}>
          <div className="lightbox-content" style={{ maxWidth: '520px', padding: 'clamp(1.4rem, 3vw, 2rem)' }} onClick={(event) => event.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'flex-start' }}>
              <div>
                <span className="badge badge-gold"><Sparkles size={14} aria-hidden="true" /> Free Daily Rashi</span>
                <h2 style={{ margin: '0.8rem 0 0.35rem', fontSize: '1.6rem', color: 'var(--maroon)' }}>
                  {(pendingRashi || selected || RASHI[0]).name} <span className="tiny muted">({(pendingRashi || selected || RASHI[0]).en})</span>
                </h2>
                <p className="small muted" style={{ margin: 0 }}>
                  Share your details once to unlock today&apos;s reading and let Astro Neelabh Shivam Ji&apos;s team stay in touch.
                </p>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setGateOpen(false)} aria-label="Close"><X size={18} aria-hidden="true" /></button>
            </div>
            <form onSubmit={unlockRashi} style={{ marginTop: '1.2rem' }}>
              <div className="field">
                <label htmlFor="hr-name">Full name *</label>
                <input id="hr-name" className="input" value={gateForm.name} onChange={(event) => setGateForm((current) => ({ ...current, name: event.target.value }))} placeholder="Your full name" required />
              </div>
              <div className="field" style={{ marginTop: '0.8rem' }}>
                <label htmlFor="hr-email">Email *</label>
                <input id="hr-email" className="input" type="email" value={gateForm.email} onChange={(event) => setGateForm((current) => ({ ...current, email: event.target.value }))} placeholder="name@example.com" required />
              </div>
              <div className="field" style={{ marginTop: '0.8rem' }}>
                <label htmlFor="hr-phone">WhatsApp / Phone *</label>
                <input id="hr-phone" className="input" type="tel" value={gateForm.phone} onChange={(event) => setGateForm((current) => ({ ...current, phone: event.target.value }))} placeholder="+91 / +44 / +1" required />
              </div>
              {gateError && <div className="alert alert-error" style={{ marginTop: '0.8rem' }}>{gateError}</div>}
              <button type="submit" className="btn btn-gold btn-lg btn-block" disabled={gateBusy} style={{ marginTop: '1.1rem' }}>
                {gateBusy ? <><Loader2 size={18} className="spin" aria-hidden="true" /> Unlocking…</> : 'Unlock Free Reading'}
              </button>
              <p className="tiny muted" style={{ margin: '0.8rem 0 0' }}>
                We use your details only to share readings and consultation updates.
              </p>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function LinkOrBook({ primary = false }) {
  return (
    <a href="/book-consultation" className={`btn ${primary ? 'btn-gold' : 'btn-primary'} btn-lg`}>
      Book Based on This Reading
    </a>
  );
}