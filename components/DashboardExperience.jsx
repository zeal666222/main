'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Crown,
  Loader2,
  LogOut,
  Mail,
  PencilLine,
  Phone,
  ShieldCheck,
  UserRound
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { getSupabase } from '@/lib/supabase/client';
import { formatDate, statusTone } from '@/lib/utils';

const statusLabels = {
  new: 'New',
  contacted: 'Contacted',
  scheduled: 'Scheduled',
  paid: 'Paid',
  closed: 'Closed'
};

export default function DashboardExperience() {
  const router = useRouter();
  const { user, profile, loading, configured, isAdmin, signOut, refreshProfile, updateProfile } = useAuth();
  const [leads, setLeads] = useState([]);
  const [leadsLoading, setLeadsLoading] = useState(true);
  const [form, setForm] = useState({ full_name: '', phone: '', dob: '', tob: '', pob: '' });
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isAdmin) router.replace('/admin');
  }, [isAdmin, router]);

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
        dob: profile.dob || '',
        tob: profile.tob || '',
        pob: profile.pob || ''
      });
    }
  }, [profile]);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!user || !configured) {
        setLeadsLoading(false);
        return;
      }
      const supabase = getSupabase();
      if (!supabase) {
        setLeadsLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (active) {
        if (!error) setLeads(data || []);
        else console.warn('Dashboard leads error', error.message);
        setLeadsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user, configured]);

  if (loading) {
    return (
      <section className="section">
        <div className="container-narrow" style={{ textAlign: 'center', padding: '4rem 0' }}>
          <Loader2 size={36} color="var(--gold)" style={{ animation: 'spin 1s linear infinite' }} aria-hidden="true" />
          <p className="muted" style={{ marginTop: '1rem' }}>Opening your client portal…</p>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="section">
        <div className="container-narrow" style={{ textAlign: 'center' }}>
          <span className="badge badge-gold"><ShieldCheck size={14} aria-hidden="true" /> Client Portal</span>
          <h1 className="display" style={{ marginTop: '1rem' }}>Sign in to <em>your portal</em></h1>
          <p className="lead" style={{ marginInline: 'auto' }}>
            Your birth vault, saved numerology notes and consultation status live here. Sign in to
            view or update your details.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <Link className="btn btn-primary btn-lg" href="/login">Sign In</Link>
            <Link className="btn btn-secondary btn-lg" href="/signup">Create a Free Account</Link>
          </div>
          <p className="tiny muted" style={{ marginTop: '1.5rem' }}>
            New visitors can still <Link href="/book-consultation">book a consultation</Link> without an account.
          </p>
        </div>
      </section>
    );
  }

  const ownLeads = leads;
  const notes = ownLeads.filter((lead) =>
    /numerolog|lo shu|mulank|bhagyank/i.test(`${lead.service_name || ''} ${lead.user_query || ''}`)
  );
  const counts = {
    new: ownLeads.filter((lead) => lead.status === 'new').length,
    contacted: ownLeads.filter((lead) => lead.status === 'contacted').length,
    scheduled: ownLeads.filter((lead) => lead.status === 'scheduled').length,
    paid: ownLeads.filter((lead) => lead.status === 'paid').length,
    closed: ownLeads.filter((lead) => lead.status === 'closed').length
  };

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    const payload = {};
    if (form.full_name.trim()) payload.full_name = form.full_name.trim();
    if (form.phone.trim()) payload.phone = form.phone.trim();
    if (form.dob) payload.dob = form.dob;
    if (form.tob) payload.tob = form.tob;
    if (form.pob.trim()) payload.pob = form.pob.trim();

    const result = await updateProfile(payload);
    if (result.ok) {
      setMessage('Your birth vault has been saved.');
      await refreshProfile();
    } else {
      setMessage(result.error || 'Unable to save your birth vault.');
    }
    setSaving(false);
  };

  return (
    <section className="section">
      <div className="container-wide">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div>
            <span className="badge badge-gold"><Crown size={14} aria-hidden="true" /> Client Portal</span>
            <h1 className="display" style={{ marginTop: '0.8rem' }}>Namaste, <span style={{ color: 'var(--crimson)' }}>{profile?.full_name || user.email?.split('@')[0]}</span></h1>
            <p className="muted">Your birth vault, saved notes and consultation status.</p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Link className="btn btn-secondary btn-sm" href="/book-consultation">Book a Consultation</Link>
            <button type="button" className="btn btn-ghost btn-sm" onClick={signOut}><LogOut size={17} aria-hidden="true" /> Sign Out</button>
          </div>
        </div>

        <div className="kpi-grid" style={{ marginTop: '1.8rem' }}>
          <div className="kpi-card"><span className="label">Saved Profile</span><span className="value" style={{ fontSize: '1.4rem' }}>{profile?.full_name || 'Not complete'}</span><span className="tiny muted">{profile?.pob || 'Place of birth not set'}</span></div>
          <div className="kpi-card"><span className="label">Requests</span><span className="value">{ownLeads.length}</span><span className="tiny muted">{counts.scheduled + counts.paid} scheduled / paid</span></div>
          <div className="kpi-card"><span className="label">Saved Notes</span><span className="value">{notes.length}</span><span className="tiny muted">Numerology &amp; tool notes</span></div>
          <div className="kpi-card"><span className="label">New Inquiries</span><span className="value">{counts.new}</span><span className="tiny muted">Awaiting team contact</span></div>
        </div>

        <div className="dashboard-grid">
          <div style={{ display: 'grid', gap: '1.4rem' }}>
            <div className="panel" style={{ padding: 'clamp(1.3rem, 2vw, 1.9rem)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <div>
                  <span className="eyebrow">Birth Vault</span>
                  <h2 style={{ fontSize: 'clamp(1.5rem, 1.2rem + 1vw, 2rem)' }}>Your saved birth profile</h2>
                </div>
                <span className="badge badge-muted"><UserRound size={14} aria-hidden="true" /> {profile?.role === 'admin' ? 'Admin' : 'Client'}</span>
              </div>
              <form onSubmit={save} style={{ marginTop: '1rem' }}>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="p-name">Full Name</label>
                    <input id="p-name" className="input" value={form.full_name} onChange={update('full_name')} />
                  </div>
                  <div className="field">
                    <label htmlFor="p-phone">Phone / WhatsApp</label>
                    <input id="p-phone" className="input" value={form.phone} onChange={update('phone')} />
                  </div>
                  <div className="field">
                    <label htmlFor="p-dob">Date of Birth</label>
                    <input id="p-dob" type="date" className="input" value={form.dob} onChange={update('dob')} />
                  </div>
                  <div className="field">
                    <label htmlFor="p-tob">Time of Birth</label>
                    <input id="p-tob" type="time" className="input" value={form.tob} onChange={update('tob')} />
                  </div>
                  <div className="field" style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="p-pob">Place of Birth</label>
                    <input id="p-pob" className="input" value={form.pob} onChange={update('pob')} />
                  </div>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving…' : 'Save Birth Vault'} <PencilLine size={17} aria-hidden="true" />
                  </button>
                  {message && <span className={`small ${message.includes('Unable') ? 'text-danger' : 'text-success'}`}>{message}</span>}
                </div>
              </form>
            </div>

            <div className="panel" style={{ padding: 'clamp(1.3rem, 2vw, 1.9rem)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <div>
                  <span className="eyebrow">Consultation Status</span>
                  <h2 style={{ fontSize: 'clamp(1.5rem, 1.2rem + 1vw, 2rem)' }}>Your requests</h2>
                </div>
                <span className="badge badge-muted">{ownLeads.length} total</span>
              </div>

              {leadsLoading ? (
                <p className="muted" style={{ marginTop: '1rem' }}>Loading your requests…</p>
              ) : ownLeads.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                  <CalendarDays size={34} color="var(--gold)" aria-hidden="true" />
                  <p style={{ margin: '0.8rem 0 0.4rem' }}>No requests yet.</p>
                  <p className="small muted">Book a consultation and it will appear here with its status.</p>
                  <Link className="btn btn-primary btn-sm" href="/book-consultation">Book a Consultation</Link>
                </div>
              ) : (
                <div className="table-wrap" style={{ marginTop: '1rem' }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Request</th>
                        <th>Service</th>
                        <th>Birth / Contact</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ownLeads.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <strong>{formatDate(item.created_at)}</strong>
                            <div className="tiny muted">{item.full_name} · {item.email}</div>
                          </td>
                          <td>
                            {item.service_name}
                            <div className="tiny muted">{item.user_type}</div>
                          </td>
                          <td>
                            {item.dob || '—'} {item.tob ? `, ${item.tob}` : ''}<br />
                            <span className="tiny muted">{item.pob || '—'}</span>
                          </td>
                          <td>
                            <span className={`badge badge-${statusTone(item.status)}`}>{statusLabels[item.status] || item.status}</span>
                            {item.admin_notes ? <div className="tiny muted" style={{ marginTop: '0.4rem' }}>Note: {item.admin_notes}</div> : null}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gap: '1.2rem' }}>
            <div className="panel" style={{ padding: '1.4rem' }}>
              <span className="badge"><CheckCircle2 size={14} aria-hidden="true" /> Saved Notes</span>
              <h3 style={{ marginTop: '0.8rem' }}>Past AI &amp; numerology notes</h3>
              {notes.length === 0 ? (
                <p className="small muted" style={{ margin: '0.8rem 0 0' }}>
                  Your personalized numerology notes and tool outputs will appear here.
                </p>
              ) : (
                <div style={{ display: 'grid', gap: '0.8rem', marginTop: '0.8rem' }}>
                  {notes.slice(0, 6).map((note) => (
                    <div key={note.id} style={{ borderBottom: '1px solid var(--line-soft)', paddingBottom: '0.7rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6rem', flexWrap: 'wrap' }}>
                        <strong>{note.service_name}</strong>
                        <span className="tiny muted">{formatDate(note.created_at)}</span>
                      </div>
                      <p className="small" style={{ margin: '0.35rem 0 0' }}>{note.user_query || 'Personalized note generated.'}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="panel" style={{ padding: '1.4rem', background: 'var(--maroon)', color: '#f0ddcf' }}>
              <Mail size={22} color="var(--gold-light)" aria-hidden="true" />
              <h3 style={{ color: 'var(--gold-pale)', marginTop: '0.8rem' }}>Need to update your contact?</h3>
              <p className="small" style={{ color: '#f0ddcf' }}>
                Update your birth vault above, or message the team on WhatsApp with your account email.
              </p>
              <a className="btn btn-gold btn-sm" href="https://wa.me/918736066349" target="_blank" rel="noreferrer">
                <Phone size={16} aria-hidden="true" /> WhatsApp the Team
              </a>
            </div>

            <div className="panel" style={{ padding: '1.4rem' }}>
              <ShieldCheck size={22} color="var(--gold)" aria-hidden="true" />
              <h3 style={{ marginTop: '0.8rem' }}>Private by design</h3>
              <p className="small muted">
                Your profile and requests are visible to you and the admin team only. Row-level
                security protects the data at the database level.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}