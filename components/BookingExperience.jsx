'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  CalendarClock,
  Info,
  LockKeyhole,
  MessageCircle,
  Sparkles
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useCurrency, Price } from '@/lib/currency';
import { useSiteData } from '@/lib/site-data';
import { getServiceImage } from '@/lib/service-images';
import { whatsappUrl } from '@/lib/utils';

const slots = [
  'India Evening (7:00 PM – 9:30 PM IST)',
  'Weekend IST (10:00 AM – 7:00 PM IST)',
  'UK / Europe Afternoon (GMT/BST)',
  'USA / Canada Morning (EST/PST)',
  'UAE / Singapore / Australia'
];

const userTypes = ['Individual', 'Business Founder', 'Family', 'Other'];

export default function BookingExperience() {
  const { user, profile, configured } = useAuth();
  const { services, serviceImages } = useSiteData();
  const { money } = useCurrency();
  const [form, setForm] = useState({
    service: '',
    name: '',
    email: '',
    phone: '',
    dob: '',
    tob: '',
    pob: '',
    userType: 'Individual',
    slot: slots[0],
    query: '',
    consent: false
  });
  const [status, setStatus] = useState('idle');
  const [lead, setLead] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const preselected = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const raw = new URLSearchParams(window.location.search).get('service') || '';
    const service = services.find((item) => item.id === raw || item.title === raw || item.pageSlug === raw);
    return service?.title || raw;
  }, [services]);

  useEffect(() => {
    if (preselected) {
      setForm((current) => ({ ...current, service: preselected }));
    }
  }, [preselected]);

  useEffect(() => {
    if (!user || !profile) return;
    setForm((current) => ({
      ...current,
      name: current.name || profile.full_name || '',
      email: current.email || profile.email || user.email || '',
      dob: current.dob || profile.dob || '',
      tob: current.tob || profile.tob || '',
      pob: current.pob || profile.pob || ''
    }));
  }, [user, profile]);

  const selectedService = services.find((service) => service.title === form.service) || services[0];
  const selectedImage =
    serviceImages?.[selectedService?.id] ||
    selectedService?.image ||
    getServiceImage(selectedService?.id, selectedService?.pageSlug);

  const update = (field) => (event) => {
    const value = field === 'consent' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    setStatus('idle');
    setError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!configured) {
      setError('Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, then restart the dev server.');
      return;
    }
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.dob || !form.pob) {
      setError('Please complete name, email, WhatsApp/phone, date of birth and place of birth.');
      return;
    }
    if (!form.consent) {
      setError('Please accept the contact and privacy note before submitting.');
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          dob: form.dob,
          tob: form.tob || null,
          pob: form.pob.trim(),
          user_type: form.userType,
          service_name: selectedService?.title || form.service,
          service_category: selectedService?.category || 'individual',
          user_query: `${form.slot} — ${form.query.trim() || 'General consultation request'}`,
          lead_source: 'form'
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Unable to submit your request.');
      setLead(data.lead);
      setStatus('success');
    } catch (err) {
      setError(err.message || 'Unable to submit your request. Please try again or message us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  if (status === 'success' && lead) {
    return (
      <section className="section">
        <div className="container-narrow" style={{ maxWidth: '860px', marginInline: 'auto' }}>
          <div className="panel" style={{ padding: 'clamp(1.6rem, 3vw, 2.6rem)', textAlign: 'center' }}>
            <span className="badge badge-green" style={{ marginBottom: '1rem' }}><CheckCircle2 size={14} aria-hidden="true" /> Request Registered</span>
            <h1 className="display">Thank you, <span style={{ color: 'var(--crimson)' }}>{lead.full_name.split(' ')[0]}</span></h1>
            <p className="lead" style={{ marginInline: 'auto' }}>
              Your request <strong>{lead.id}</strong> is in Astro Neelabh Shivam Ji’s CRM. The team will reply on
              WhatsApp or email with a suitable slot and payment options.
            </p>
            <div style={{ display: 'grid', gap: '0.8rem', textAlign: 'left', margin: '1.6rem 0' }}>
              <div className="kpi-card" style={{ background: 'var(--cream)' }}>
                <span className="label">Service</span>
                <strong>{selectedService?.title || form.service}</strong>
              </div>
              <div className="kpi-card" style={{ background: 'var(--cream)' }}>
                <span className="label">Preferred Window</span>
                <strong>{form.slot}</strong>
              </div>
              <div className="kpi-card" style={{ background: 'var(--cream)' }}>
                <span className="label">WhatsApp</span>
                <strong>{form.phone}</strong>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a className="btn btn-primary btn-lg" href={whatsappUrl(`Hello, I have submitted a consultation request (Lead ${lead.id}). Name: ${lead.full_name}. Service: ${selectedService?.title || form.service}. Preferred window: ${form.slot}.`)} target="_blank" rel="noreferrer">
                <MessageCircle size={19} aria-hidden="true" /> Continue on WhatsApp
              </a>
              {user ? <Link className="btn btn-secondary btn-lg" href="/dashboard">Open Client Portal</Link> : <Link className="btn btn-secondary btn-lg" href="/login">Sign In to Track Requests</Link>}
            </div>
            <p className="tiny muted" style={{ marginTop: '1.4rem' }}>
              Need to correct something? Message us on WhatsApp with your lead ID.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container-wide">
        <div className="grid grid-2" style={{ alignItems: 'start' }}>
          <div className="panel" style={{ padding: 'clamp(1.4rem, 2.4vw, 2.4rem)' }}>
            <span className="eyebrow">Direct Intake</span>
            <h1 className="display">Book a <em>Vedic Consultation</em></h1>
            <p className="muted">
              Complete your details below. Submissions appear in the Admin CRM pipeline. If you are
              signed in, your saved birth profile is pre-filled.
            </p>

            {!configured && (
              <div className="alert alert-info">
                <LockKeyhole size={16} style={{ verticalAlign: '-2px', marginRight: '0.35rem' }} aria-hidden="true" />
                Supabase is not configured. Add your project URL and anon key to <code>.env.local</code> to enable live submissions.
              </div>
            )}

            <form onSubmit={submit} style={{ marginTop: '1.4rem' }}>
              <div className="form-grid">
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="bk-service">Consultation Service</label>
                  <select id="bk-service" className="input" value={form.service} onChange={update('service')} required>
                    <option value="" disabled>Select a service</option>
                    {services.map((service) => (
                      <option key={service.id} value={service.title}>
                        {service.title} — {money(service.priceInr, service.priceUsd)} ({service.durationMins} min)
                      </option>
                    ))}
                  </select>
                  {selectedImage?.src ? (
                    <div className="service-hero-media" style={{ marginTop: '0.9rem', maxWidth: '360px' }}>
                      <picture>
                        <source srcSet={selectedImage.src} type="image/webp" />
                        <img
                          src={selectedImage.src}
                          alt={selectedImage.alt || selectedService?.title || 'Selected consultation service'}
                          loading="lazy"
                          decoding="async"
                          width="1200"
                          height="900"
                        />
                      </picture>
                    </div>
                  ) : null}
                </div>
                <div className="field">
                  <label htmlFor="bk-name">Full Name *</label>
                  <input id="bk-name" className="input" value={form.name} onChange={update('name')} placeholder="e.g., Ananya Verma" required />
                </div>
                <div className="field">
                  <label htmlFor="bk-email">Email Address *</label>
                  <input id="bk-email" type="email" className="input" value={form.email} onChange={update('email')} placeholder="name@example.com" required />
                </div>
                <div className="field">
                  <label htmlFor="bk-phone">WhatsApp / Phone *</label>
                  <input id="bk-phone" className="input" value={form.phone} onChange={update('phone')} placeholder="+91 / +44 / +1" required />
                </div>
                <div className="field">
                  <label htmlFor="bk-dob">Date of Birth *</label>
                  <input id="bk-dob" type="date" className="input" value={form.dob} onChange={update('dob')} required />
                </div>
                <div className="field">
                  <label htmlFor="bk-tob">Time of Birth (optional for numerology)</label>
                  <input id="bk-tob" type="time" className="input" value={form.tob} onChange={update('tob')} />
                </div>
                <div className="field">
                  <label htmlFor="bk-pob">Place of Birth (City, Country) *</label>
                  <input id="bk-pob" className="input" value={form.pob} onChange={update('pob')} placeholder="e.g., Prayagraj, India" required />
                </div>
                <div className="field">
                  <label htmlFor="bk-usertype">User Type</label>
                  <select id="bk-usertype" className="input" value={form.userType} onChange={update('userType')}>
                    {userTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                  </select>
                </div>
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="bk-slot">Preferred Timezone Window</label>
                  <select id="bk-slot" className="input" value={form.slot} onChange={update('slot')}>
                    {slots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                  </select>
                </div>
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="bk-query">Primary Question or Karmic Focus</label>
                  <textarea id="bk-query" className="input" value={form.query} onChange={update('query')} placeholder="Share your key question (career, business partner, marriage, pending karma)…" />
                </div>
              </div>

              <label style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start', marginTop: '1rem', fontSize: '0.9rem' }}>
                <input type="checkbox" checked={form.consent} onChange={update('consent')} style={{ marginTop: '0.35rem' }} required />
                <span>I agree to be contacted about this enquiry and have read the <a href="/contact#privacy">privacy policy</a>.</span>
              </label>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-lg" disabled={submitting || !configured}>
                  {submitting ? 'Registering…' : 'Confirm & Register Consultation'}
                </button>
                <span className="form-hint">
                  <CalendarClock size={16} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} aria-hidden="true" />
                  WhatsApp: +91-8736066349 · UPI: neelabh.shivam.ns@okicici
                </span>
              </div>
            </form>

            {error && <div className="alert alert-error">{error}</div>}
          </div>

          <div style={{ display: 'grid', gap: '1.2rem' }}>
            <div className="panel" style={{ padding: '1.5rem' }}>
              <span className="badge badge-gold"><Info size={14} aria-hidden="true" /> Payment &amp; Scheduling</span>
              <h3 style={{ marginTop: '0.8rem' }}>Simple, transparent options</h3>
              <ul style={{ paddingLeft: '1.1rem' }}>
                <li>India: UPI (neelabh.shivam.ns@okicici), Paytm/PhonePe, cards and net banking via Razorpay.</li>
                <li>International: Wise / international transfer and card options.</li>
                <li>Sessions are 07:00–09:30 PM IST by appointment, with international slots.</li>
                <li>A pre-filled WhatsApp confirmation is generated after submission.</li>
              </ul>
            </div>

            <div className="panel" style={{ padding: '1.5rem' }}>
              <span className="badge"><Sparkles size={14} aria-hidden="true" /> Need Help Choosing?</span>
              <h3 style={{ marginTop: '0.8rem' }}>Ask the team or Ananya</h3>
              <p className="small muted">
                Share your intent and the team will suggest a focused consultation or the full
                holistic session.
              </p>
              <a className="btn btn-secondary btn-block" href="https://wa.me/918736066349" target="_blank" rel="noreferrer">
                <MessageCircle size={18} aria-hidden="true" /> WhatsApp +91-8736066349
              </a>
            </div>

            <div className="panel" style={{ padding: '1.5rem', background: 'var(--maroon)', color: '#f0ddcf' }}>
              <h3 style={{ color: 'var(--gold-pale)' }}>Signed in?</h3>
              <p className="small" style={{ color: '#f0ddcf' }}>
                {user
                  ? `Your profile is available for pre-fill: ${profile?.full_name || user.email}.`
                  : 'Create a free account to save your birth profile, track requests and access your client portal.'}
              </p>
              {user ? (
                <Link className="btn btn-gold btn-sm" href="/dashboard">Open Client Portal</Link>
              ) : (
                <Link className="btn btn-gold btn-sm" href="/signup">Create a Free Account</Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}