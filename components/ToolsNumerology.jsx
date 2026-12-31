'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Copy, Download, LockKeyhole, MailCheck, Sparkles } from 'lucide-react';
import { computeNumerology, buildNumerologyNote } from '@/lib/numerology';
import { whatsappUrl } from '@/lib/utils';

const FALLBACK_NAME = 'Seeker';
const FALLBACK_DOB = '1991-05-18';

export default function ToolsNumerologyPage() {
  const [name, setName] = useState('');
  const [dob, setDob] = useState(FALLBACK_DOB);
  const [gender, setGender] = useState('male');
  const [result, setResult] = useState(null);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [leadCaptured, setLeadCaptured] = useState(false);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const captureLead = async () => {
    if (leadCaptured) return { ok: true };
    if (!name.trim() || !email.trim() || phone.trim().replace(/\D/g, '').length < 8) {
      return { ok: false, error: 'Please enter your full name, email address and WhatsApp/phone number to use the free reading.' };
    }
    const leadResponse = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: name.trim(),
        dob: dob || FALLBACK_DOB,
        email: email.trim(),
        phone: phone.trim(),
        user_type: 'Individual',
        service_name: 'Personal Name & Lo Shu Numerology',
        service_category: 'individual',
        user_query: 'Free Lo Shu / personalized AI numerology note',
        lead_source: 'numerology_tool'
      })
    });
    const leadData = await leadResponse.json().catch(() => ({}));
    if (!leadResponse.ok) {
      return { ok: false, error: leadData.error || 'Unable to capture your details. Please try again.' };
    }
    setLeadCaptured(true);
    return { ok: true };
  };

  const calculate = async (event) => {
    event.preventDefault();
    setMessage('');
    setLoading(true);
    try {
      const captured = await captureLead();
      if (!captured.ok) {
        setMessage(captured.error);
        return;
      }
      setResult(computeNumerology({ name: name || FALLBACK_NAME, dob: dob || FALLBACK_DOB, gender }));
      setUnlocked(false);
      setNote('');
      setMessage('Details captured. Your Lo Shu reading and personalized note are ready below.');
    } catch {
      setMessage('Unable to capture your details right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const unlock = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    const base = buildNumerologyNote({ name: name || FALLBACK_NAME, dob: dob || FALLBACK_DOB, gender });

    try {
      const captured = await captureLead();
      if (!captured.ok) {
        setMessage(captured.error);
        setLoading(false);
        return;
      }
      let aiNote = base;
      setMessage('Details captured. Generating your personalized note…');
      const noteResponse = await fetch('/api/numerology-note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name || FALLBACK_NAME,
          dob: dob || FALLBACK_DOB,
          gender,
          email
        })
      });
      if (noteResponse.ok) {
        const data = await noteResponse.json();
        if (data.note) aiNote = data.note;
      }
      setNote(aiNote);
      setUnlocked(true);
    } catch {
      setNote(base);
      setUnlocked(true);
      setMessage('The AI service is unavailable, so you are seeing the deterministic numerological note.');
    } finally {
      setLoading(false);
    }
  };

  const copyNote = async () => {
    try {
      await navigator.clipboard.writeText(note);
      setMessage('Note copied to clipboard.');
    } catch {
      setMessage('Copy is not available in this browser.');
    }
  };

  return (
    <>
      <section className="hero" style={{ paddingBottom: '3rem' }}>
        <div className="container">
          <span className="badge badge-gold"><Sparkles size={14} aria-hidden="true" /> Free AI Lo Shu &amp; Mulank/Bhagyank Calculator</span>
          <h1 className="display" style={{ marginTop: '1rem' }}>Instant <em>Lo Shu &amp; Numerology</em></h1>
          <p className="lead">
            Enter your full name and date of birth to compute your Mulank (psychic), Bhagyank
            (destiny), Kua number, 3×3 Lo Shu Grid planes, and a Karmic Ascension summary. The
            personalized AI note is unlocked with a quick lead-capture form.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '0' }}>
        <div className="container-wide">
          <div className="grid grid-2" style={{ alignItems: 'start' }}>
            <div className="panel" style={{ padding: 'clamp(1.4rem, 2vw, 2rem)' }}>
              <span className="eyebrow">Your Details</span>
              <h2 style={{ fontSize: 'clamp(1.6rem, 1.2rem + 1.2vw, 2.2rem)' }}>Calculate your numbers</h2>
              <form onSubmit={calculate}>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="ls-name">Full Name *</label>
                    <input id="ls-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Aarav Deshmukh" required />
                  </div>
                  <div className="field">
                    <label htmlFor="ls-dob">Date of Birth *</label>
                    <input id="ls-dob" type="date" className="input" value={dob} onChange={(e) => setDob(e.target.value)} required />
                  </div>
                  <div className="field">
                    <label htmlFor="ls-email">Email Address *</label>
                    <input id="ls-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required />
                  </div>
                  <div className="field">
                    <label htmlFor="ls-phone">WhatsApp / Phone *</label>
                    <input id="ls-phone" type="tel" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 / +44 / +1" required />
                  </div>
                  <div className="field">
                    <label htmlFor="ls-gender">Gender for Kua number</label>
                    <select id="ls-gender" className="input" value={gender} onChange={(e) => setGender(e.target.value)}>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>
                </div>
                {message && !unlocked && <div className="alert alert-info" style={{ marginBottom: '0.8rem' }}>{message}</div>}
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Preparing your reading…' : 'Calculate Free Numerology Reading'}</button>
                  <button type="button" className="btn btn-secondary" onClick={() => { setName(''); setDob(FALLBACK_DOB); setResult(null); setUnlocked(false); setNote(''); setMessage(''); }}>Reset</button>
                </div>
              </form>

              {result && (
                <div style={{ marginTop: '1.8rem' }}>
                  <div className="grid grid-3">
                    <div className="kpi-card"><span className="label">Mulank (Psychic)</span><span className="value">{result.mulank}</span><span className="tiny muted">{result.planets[result.mulank].planet} · {result.planets[result.mulank].element}</span></div>
                    <div className="kpi-card"><span className="label">Bhagyank (Destiny)</span><span className="value">{result.bhagyank}</span><span className="tiny muted">{result.planets[result.bhagyank].planet} · Life path</span></div>
                    <div className="kpi-card"><span className="label">Kua Number</span><span className="value">{result.kua}</span><span className="tiny muted">Directional harmony index</span></div>
                  </div>

                  <div className="grid grid-2" style={{ marginTop: '1.5rem', alignItems: 'start' }}>
                    <div>
                      <h3 style={{ marginBottom: '0.8rem' }}>3×3 Lo Shu Grid</h3>
                      <div className="loshu-grid">
                        {result.gridOrder.map((cell) => {
                          const count = result.counts[cell.number] || 0;
                          return (
                            <div key={cell.number} className={`loshu-cell ${count ? 'present' : ''}`}>
                              <span className="loshu-number">{count ? String(cell.number).repeat(count) : '—'}</span>
                              <span className="loshu-meta">{cell.planet}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <h3 style={{ marginBottom: '0.8rem' }}>Interpretation</h3>
                      <ul style={{ paddingLeft: '1.1rem' }}>
                        {result.notes.map((item) => <li key={item} style={{ marginBottom: '0.55rem' }}>{item}</li>)}
                      </ul>
                      {result.nameNumber ? <p className="small muted">Name vibration reduces to <strong>{result.nameNumber}</strong>.</p> : null}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="panel" style={{ padding: 'clamp(1.4rem, 2vw, 2rem)' }}>
              <span className="eyebrow">Personalized AI Note</span>
              <h2 style={{ fontSize: 'clamp(1.6rem, 1.2rem + 1.2vw, 2.2rem)' }}>Unlock the full reading</h2>
              <p className="muted">
                Share your name, date of birth, email and WhatsApp number. The team captures the lead
                in the CRM and generates a personalized note with practical focus areas.
              </p>

              <form onSubmit={unlock} style={{ marginTop: '1.3rem' }}>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="un-name">Full Name</label>
                    <input id="un-name" className="input" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div className="field">
                    <label htmlFor="un-dob">Date of Birth</label>
                    <input id="un-dob" type="date" className="input" value={dob} onChange={(e) => setDob(e.target.value)} required />
                  </div>
                  <div className="field">
                    <label htmlFor="un-email">Email Address</label>
                    <input id="un-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required />
                  </div>
                  <div className="field">
                    <label htmlFor="un-phone">WhatsApp / Phone</label>
                    <input id="un-phone" type="tel" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 / +44 / +1" required />
                  </div>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-gold btn-lg" disabled={loading}>
                    {loading ? 'Preparing your note…' : 'Unlock Personalized Note'} <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </div>
              </form>

              {message && <div className={`alert ${unlocked ? 'alert-success' : 'alert-info'}`}>{message}</div>}

              {unlocked && note && (
                <div style={{ marginTop: '1.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <h3>Your Numerology Note</h3>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={copyNote}><Copy size={16} aria-hidden="true" /> Copy</button>
                      <a className="btn btn-secondary btn-sm" href={whatsappUrl(note)} target="_blank" rel="noreferrer"><MailCheck size={16} aria-hidden="true" /> WhatsApp</a>
                    </div>
                  </div>
                  <pre style={{ whiteSpace: 'pre-wrap', background: 'var(--cream)', border: '1px solid var(--line-soft)', borderRadius: '12px', padding: '1rem', maxHeight: '340px', overflow: 'auto', fontSize: '0.9rem' }}>
                    {note}
                  </pre>
                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '0.9rem' }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => {
                      const blob = new Blob([note], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const link = document.createElement('a');
                      link.href = url;
                      link.download = 'karmic-ascension-numerology-note.txt';
                      link.click();
                      URL.revokeObjectURL(url);
                    }}><Download size={16} aria-hidden="true" /> Download</button>
                    <Link className="btn btn-primary btn-sm" href="/book-consultation">Book the Full Consultation <ArrowRight size={16} aria-hidden="true" /></Link>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start', marginTop: '1.4rem', padding: '0.9rem', background: 'var(--gold-pale)', borderRadius: '12px' }}>
                <LockKeyhole size={20} color="var(--maroon)" aria-hidden="true" />
                <p className="small" style={{ margin: 0 }}>
                  Your details are used to register the enquiry and generate the note. They are not
                  shared publicly. Read the <a href="/contact#privacy">privacy policy</a>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-maroon">
        <div className="container center">
          <h2 className="display">Go deeper with a <em>personal consultation</em></h2>
          <p className="lead" style={{ marginInline: 'auto' }}>
            The free tool gives the numbers and grid. A consultation adds name vibration, life-cycle
            interpretation, career/business choices and practical recommendations.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <Link className="btn btn-gold btn-lg" href="/numerology-personal">Personal Numerology</Link>
            <Link className="btn btn-secondary btn-lg" href="/book-consultation">Book a Consultation</Link>
          </div>
        </div>
      </section>
    </>
  );
}