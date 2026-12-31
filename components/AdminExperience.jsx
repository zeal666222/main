'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  CalendarDays,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
  X
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { getSupabase } from '@/lib/supabase/client';
import { formatDate, statusTone } from '@/lib/utils';
import { computeAnalytics } from '@/lib/analytics';
import AnalyticsDashboard from '@/components/AdminAnalytics';
import { servicePages } from '@/lib/data';
import { serviceImages as defaultServiceImages, servicePageImages as defaultServicePageImages } from '@/lib/service-images';

const tabs = [
  { id: 'analytics', label: 'Analytics' },
  { id: 'leads', label: 'Leads CRM' },
  { id: 'users', label: 'Users' },
  { id: 'activity', label: 'Activity' },
  { id: 'content', label: 'Site Content & CMS' },
  { id: 'services', label: 'Services' },
  { id: 'blog', label: 'Daily Blog' },
  { id: 'security', label: 'Security Settings' }
];

const activityFilters = [
  { id: 'all', label: 'All Events' },
  { id: 'concierge', label: 'Ananya' },
  { id: 'leads', label: 'Leads' },
  { id: 'traffic', label: 'Traffic' },
  { id: 'tools', label: 'Tools' }
];

const statusLabels = {
  new: 'New',
  contacted: 'Contacted',
  scheduled: 'Scheduled',
  paid: 'Paid',
  closed: 'Closed'
};

function leadSourceLabel(lead) {
  const src = String(lead?.lead_source || 'form').toLowerCase();
  if (src === 'siddhi') return 'Siddhi';
  if (src === 'ananya' || src === 'ai_concierge') {
    return /^Siddhi:/m.test(lead?.chat_transcript || '') || /siddhi/i.test(lead?.admin_notes || '') ? 'Siddhi' : 'Ananya';
  }
  if (src === 'numerology_tool' || src === 'free_tool') return 'Free Tool';
  if (src === 'google_signin' || src === 'google_popup') return 'Google Sign-In';
  if (src === 'form') return /google/i.test(lead?.service_name || '') ? 'Google Sign-In' : 'Website Form';
  return src || 'Website Form';
}

const serviceCategories = ['individual', 'business'];
const disciplines = ['astrology', 'numerology', 'both', 'vastu'];

const emptyContent = {
  brand_name: 'Karmic Ascension',
  brand_tagline: 'Vedic Astrology™ · Astro Neelabh Shivam Ji',
  logo_url: '/images/logo.webp',
  hero_title: '',
  hero_subtitle: '',
  hero_image_url: '/images/hero-neelabh.webp',
  about_bio: '',
  about_image_url: '/images/hero-neelabh.webp',
  lineage_image_url: '/images/hero-neelabh.webp',
  concierge_avatar_url: '/images/ananya.svg',
  whatsapp_number: '+91-8736066349',
  contact_email: 'karmicascension@neelabhshivam.com',
  admin_email: 'ceo@zealer.co.in',
  consultation_hours: '07:00 pm - 09:30 pm IST (by appointment)',
  instagram_url: 'https://instagram.com/karmic_ascension_vedic_astro',
  youtube_url: 'https://youtube.com/@karmicascension',
  facebook_url: 'https://facebook.com/karmicascension',
  astrosage_url: 'https://varta.astrosage.com/astrologer/neelabhastro3454',
  gallery: '[]',
  service_images: '{}',
  service_page_content: '{}'
};

function ContentImageCard({ title, hint, value, aspect = '4 / 5', folder, onUpload, onChange, onError }) {
  const [busy, setBusy] = useState(false);
  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const url = await onUpload(file, folder);
      onChange(url);
    } catch (err) {
      onError(err.message || 'Image upload failed.');
    } finally {
      setBusy(false);
      event.target.value = '';
    }
  };
  return (
    <div className="panel" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
      <div>
        <strong style={{ display: 'block', color: 'var(--maroon)', fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>{title}</strong>
        {hint ? <span className="tiny muted">{hint}</span> : null}
      </div>
      <div style={{ width: '100%', aspectRatio: aspect, borderRadius: '10px', overflow: 'hidden', background: 'var(--gold-pale)', border: '1px solid var(--line)' }}>
        {value ? <img src={value} alt={title} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
      </div>
      <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', justifyContent: 'center' }}>
        <Upload size={15} aria-hidden="true" /> {busy ? 'Uploading…' : 'Upload New Image'}
        <input type="file" accept="image/*" hidden onChange={handleFile} />
      </label>
      <input className="input" style={{ fontSize: '0.8rem' }} value={value || ''} onChange={(event) => onChange(event.target.value)} placeholder="Or paste image URL" aria-label={`${title} image URL`} />
    </div>
  );
}

const CSV_HEADERS = ['ID', 'Created At', 'Name', 'Email', 'Phone', 'DOB', 'TOB', 'POB', 'User Type', 'Service', 'Source', 'Status', 'Query', 'Notes'];

function downloadCSV(rows) {
  const csv = [CSV_HEADERS, ...rows]
    .map((row) => row.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'karmic-ascension-leads.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export default function AdminExperience() {
  const { user, profile, loading, configured, isAdmin, signOut, refreshProfile } = useAuth();
  const [tab, setTab] = useState('analytics');
  const [range, setRange] = useState(14);
  const [activityFilter, setActivityFilter] = useState('all');
  const [leads, setLeads] = useState([]);
  const [activities, setActivities] = useState([]);
  const [content, setContent] = useState(emptyContent);
  const [gallery, setGallery] = useState([]);
  const [services, setServices] = useState([]);
  const [posts, setPosts] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [generatingBlog, setGeneratingBlog] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [transcript, setTranscript] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [newService, setNewService] = useState({
    title: '',
    category: 'individual',
    discipline: 'astrology',
    short_desc: '',
    price_inr: '',
    price_usd: '',
    duration_mins: 30,
    page_slug: '',
    is_featured: false,
    is_active: true
  });
  const [securityForm, setSecurityForm] = useState({ password: '', confirm: '', show: false });
  const [securityBusy, setSecurityBusy] = useState(false);
  const [cmsSection, setCmsSection] = useState('text');
  const [serviceImageMap, setServiceImageMap] = useState(defaultServiceImages);
  const [pageContent, setPageContent] = useState({});
  const [selectedServicePage, setSelectedServicePage] = useState('full-consultation');

  const passwordChecks = [
    { label: 'At least 8 characters', ok: securityForm.password.length >= 8 },
    { label: 'Uppercase & lowercase letters', ok: /[A-Z]/.test(securityForm.password) && /[a-z]/.test(securityForm.password) },
    { label: 'At least one number', ok: /\d/.test(securityForm.password) },
    { label: 'At least one symbol', ok: /[^A-Za-z0-9]/.test(securityForm.password) }
  ];

  const generateStrongPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';
    const values = new Uint32Array(16);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(values);
    else for (let i = 0; i < values.length; i += 1) values[i] = Math.floor(Math.random() * 100000);
    let generated = '';
    for (let i = 0; i < values.length; i += 1) generated += chars[values[i] % chars.length];
    setSecurityForm({ password: generated, confirm: generated, show: true });
    setError('');
    setMessage('Strong password generated. Save it somewhere safe, then click Update Admin Password.');
  };

  const updateAdminPassword = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (securityForm.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (securityForm.password !== securityForm.confirm) {
      setError('New password and confirmation do not match.');
      return;
    }
    setSecurityBusy(true);
    try {
      const supabase = getSupabase();
      if (!supabase) throw new Error('Supabase is not configured.');
      const { error: updateError } = await supabase.auth.updateUser({ password: securityForm.password });
      if (updateError) throw updateError;
      setSecurityForm({ password: '', confirm: '', show: false });
      setMessage('Admin password updated successfully. Use the new password the next time you sign in.');
    } catch (err) {
      setError(err.message || 'Unable to update admin password.');
    } finally {
      setSecurityBusy(false);
    }
  };

  useEffect(() => {
    if (!isAdmin || !configured) return;
    let active = true;
    const supabase = getSupabase();
    if (!supabase) return;

    async function load() {
      const [leadsResult, activitiesResult, contentResult, servicesResult, postsResult, profilesResult] = await Promise.all([
        supabase.from('leads').select('*').order('created_at', { ascending: false }),
        supabase.from('user_activities').select('*').order('created_at', { ascending: false }).limit(5000),
        supabase.from('site_content').select('key, value'),
        supabase.from('services').select('*').order('sort_order', { ascending: true }),
        supabase.from('blog_posts').select('id, slug, title, category, author, status, published_at, generated_by').order('published_at', { ascending: false }).limit(50),
        supabase.from('profiles').select('id, email, full_name, role, phone, created_at').order('created_at', { ascending: false })
      ]);

      if (!active) return;
      if (leadsResult.error) setError(leadsResult.error.message);
      else setLeads(leadsResult.data || []);
      if (activitiesResult.error) setError(activitiesResult.error.message);
      else setActivities(activitiesResult.data || []);

      const contentMap = { ...emptyContent };
      (contentResult.data || []).forEach((row) => {
        contentMap[row.key] = row.value ?? '';
      });
      setContent(contentMap);
      try {
        setGallery(JSON.parse(contentMap.gallery || '[]'));
      } catch {
        setGallery([]);
      }
      try {
        const savedServiceImages = JSON.parse(contentMap.service_images || '{}');
        setServiceImageMap({ ...defaultServicePageImages, ...defaultServiceImages, ...(savedServiceImages || {}) });
      } catch {
        setServiceImageMap({ ...defaultServicePageImages, ...defaultServiceImages });
      }
      try {
        setPageContent(JSON.parse(contentMap.service_page_content || '{}') || {});
      } catch {
        setPageContent({});
      }
      if (servicesResult.error) setError(servicesResult.error.message);
      else setServices(servicesResult.data || []);
      if (!postsResult.error) setPosts(postsResult.data || []);
      if (!profilesResult.error) setProfiles(profilesResult.data || []);
    }

    load();
    return () => {
      active = false;
    };
  }, [isAdmin, configured]);

  const generateTodayBlog = async () => {
    setGeneratingBlog(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/cron/daily-blog', { method: 'POST' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Unable to generate today’s article');
      setMessage(data.created ? `Published "${data.title}" via ${data.provider}.` : `Today's article is already live: "${data.title}" (${data.provider}).`);
      const supabase = getSupabase();
      if (supabase) {
        const { data: refreshed } = await supabase.from('blog_posts').select('id, slug, title, category, author, status, published_at, generated_by').order('published_at', { ascending: false }).limit(50);
        if (refreshed) setPosts(refreshed);
      }
    } catch (err) {
      setError(err.message || 'Blog generation failed');
    } finally {
      setGeneratingBlog(false);
    }
  };

  const filteredLeads = useMemo(
    () =>
      leads.filter((lead) => {
        const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
        const haystack = [
          lead.full_name,
          lead.email,
          lead.phone,
          lead.service_name,
          lead.user_query,
          lead.admin_notes
        ]
          .join(' ')
          .toLowerCase();
        return matchesStatus && haystack.includes(search.toLowerCase());
      }),
    [leads, search, statusFilter]
  );

  const counts = {
    total: leads.length,
    new: leads.filter((lead) => lead.status === 'new').length,
    scheduled: leads.filter((lead) => ['scheduled', 'paid'].includes(lead.status)).length,
    closed: leads.filter((lead) => lead.status === 'closed').length
  };

  const analytics = useMemo(
    () => computeAnalytics({ leads, activities, services, range }),
    [leads, activities, services, range]
  );

  const editableServiceSlugs = useMemo(
    () => Object.keys(servicePages).filter((slug) => servicePages[slug]?.title),
    []
  );

  const serviceImageEntries = useMemo(() => {
    const labels = {};
    services.forEach((service) => { labels[service.id] = service.title; });
    return Object.keys(serviceImageMap).map((key) => ({
      key,
      label: labels[key] || servicePages[key]?.title || key.replace(/-/g, ' '),
      src: serviceImageMap[key]?.src || '',
      alt: serviceImageMap[key]?.alt || ''
    }));
  }, [serviceImageMap, services]);

  const visibleActivities = useMemo(() => {
    const feed = activities.slice(0, 300);
    if (activityFilter === 'all') return feed;
    if (activityFilter === 'concierge') return feed.filter((item) => String(item.action_type || '').startsWith('concierge_'));
    if (activityFilter === 'leads') return feed.filter((item) => item.action_type === 'lead_create');
    if (activityFilter === 'traffic') return feed.filter((item) => item.action_type === 'page_view');
    return feed.filter((item) => item.action_type === 'daily_horoscope');
  }, [activities, activityFilter]);

  const updateLead = async (id, patch) => {
    const supabase = getSupabase();
    if (!supabase) return;
    setLeads((current) => current.map((lead) => (lead.id === id ? { ...lead, ...patch } : lead)));
    const { error: updateError } = await supabase.from('leads').update(patch).eq('id', id);
    if (updateError) {
      setError(updateError.message);
      setLeads((current) => current.map((lead) => (lead.id === id ? leads.find((item) => item.id === id) : lead)));
    }
  };

  const uploadFile = async (file, folder) => {
    const supabase = getSupabase();
    if (!supabase) throw new Error('Supabase is not configured.');
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from('site-media').upload(path, file, { cacheControl: '3600', upsert: false });
    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from('site-media').getPublicUrl(path);
    return data.publicUrl;
  };

  const saveContent = async () => {
    setSaving(true);
    setError('');
    setMessage('');
    const supabase = getSupabase();
    if (!supabase) {
      setSaving(false);
      return;
    }
    const jsonKeys = ['gallery', 'service_images', 'service_page_content'];
    const rows = Object.entries(content)
      .filter(([key]) => !jsonKeys.includes(key))
      .map(([key, value]) => ({
        key,
        label: key.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()),
        content_type: ['hero_image_url', 'about_image_url', 'lineage_image_url', 'logo_url', 'concierge_avatar_url'].includes(key) ? 'image' : 'text',
        value: String(value ?? '')
      }));
    rows.push({ key: 'gallery', label: 'Gallery', content_type: 'json', value: JSON.stringify(gallery) });
    rows.push({ key: 'service_images', label: 'Service Images', content_type: 'json', value: JSON.stringify(serviceImageMap) });
    rows.push({ key: 'service_page_content', label: 'Service Page Text', content_type: 'json', value: JSON.stringify(pageContent) });

    const { error: upsertError } = await supabase.from('site_content').upsert(rows, { onConflict: 'key' });
    if (upsertError) {
      setError(upsertError.message);
      setSaving(false);
      return;
    }
    setMessage('Site content and gallery saved. Refreshing pages to verify…');
    setSaving(false);
    setTimeout(() => window.location.reload(), 900);
  };

  const addGalleryImage = async (event) => {
    event.preventDefault();
    const input = event.target;
    const file = input.files?.[0];
    const title = input.title?.value?.trim() || 'New Gallery Image';
    const caption = input.caption?.value?.trim() || 'Added through the Admin CMS.';
    if (!file) return;
    setSaving(true);
    setError('');
    try {
      const url = await uploadFile(file, 'gallery');
      setGallery((current) => [...current, { id: `gallery-${Date.now()}`, title, caption, url, alt: title }]);
      input.reset();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateGalleryItem = (index, patch) => {
    setGallery((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
  };

  const removeGalleryImage = (id) => {
    setGallery((current) => current.filter((item) => item.id !== id));
  };

  const createService = async (event) => {
    event.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;
    setSaving(true);
    setError('');
    const { error: insertError } = await supabase.from('services').insert({
      title: newService.title,
      category: newService.category,
      discipline: newService.discipline,
      short_desc: newService.short_desc,
      price_inr: Number(newService.price_inr) || 0,
      price_usd: Number(newService.price_usd) || 0,
      duration_mins: Number(newService.duration_mins) || 0,
      page_slug: newService.page_slug || null,
      is_featured: newService.is_featured,
      is_active: newService.is_active,
      sort_order: services.length + 1
    });
    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }
    setNewService({
      title: '',
      category: 'individual',
      discipline: 'astrology',
      short_desc: '',
      price_inr: '',
      price_usd: '',
      duration_mins: 30,
      page_slug: '',
      is_featured: false,
      is_active: true
    });
    setSaving(false);
    const { data } = await supabase.from('services').select('*').order('sort_order', { ascending: true });
    setServices(data || []);
    setMessage('Service created.');
  };

  const updateService = async (service, patch) => {
    const supabase = getSupabase();
    if (!supabase) return;
    setServices((current) => current.map((item) => (item.id === service.id ? { ...item, ...patch } : item)));
    const { error: updateError } = await supabase.from('services').update(patch).eq('id', service.id);
    if (updateError) {
      setError(updateError.message);
      setServices((current) => current.map((item) => (item.id === service.id ? service : item)));
    }
  };

  if (loading) {
    return (
      <section className="section">
        <div className="container-narrow" style={{ textAlign: 'center', padding: '4rem 0' }}>
          <Loader2 size={36} color="var(--gold)" style={{ animation: 'spin 1s linear infinite' }} aria-hidden="true" />
          <p className="muted" style={{ marginTop: '1rem' }}>Verifying admin access…</p>
        </div>
      </section>
    );
  }

  if (!configured) {
    return (
      <section className="section">
        <div className="container-narrow">
          <div className="panel" style={{ padding: '2rem', textAlign: 'center' }}>
            <ShieldCheck size={36} color="var(--gold)" style={{ marginInline: 'auto' }} aria-hidden="true" />
            <h1 className="display">Admin CRM &amp; CMS</h1>
            <p className="muted">Supabase is not configured. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code>, restart, and sign in with an admin profile.</p>
            <Link className="btn btn-secondary btn-sm" href="/login">Go to Sign In</Link>
          </div>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="section">
        <div className="container-narrow" style={{ textAlign: 'center' }}>
          <h1 className="display">Admin <em>Sign In Required</em></h1>
          <p className="muted">Sign in with an admin profile to manage leads, content and services.</p>
          <Link className="btn btn-primary" href="/login">Go to Sign In</Link>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="section">
        <div className="container-narrow">
          <div className="panel" style={{ padding: '2rem', textAlign: 'center' }}>
            <ShieldCheck size={36} color="var(--error)" style={{ marginInline: 'auto' }} aria-hidden="true" />
            <h1 className="display">Access <em>Restricted</em></h1>
            <p className="muted">
              Your profile is not an admin. To promote the signed-in account, run this in the Supabase SQL Editor while signed in as that user:
            </p>
            <pre style={{ textAlign: 'left', background: 'var(--cream)', border: '1px solid var(--line-soft)', borderRadius: '10px', padding: '1rem', overflow: 'auto' }}>
              update public.profiles set role = 'admin' where email = '{user.email}';
            </pre>
            <p className="tiny muted">Then refresh this page.</p>
            <button type="button" className="btn btn-secondary btn-sm" onClick={signOut}><LogOut size={16} aria-hidden="true" /> Sign Out</button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container-wide">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div>
            <span className="badge badge-gold"><ShieldCheck size={14} aria-hidden="true" /> Admin CRM &amp; Live CMS</span>
            <h1 className="display" style={{ marginTop: '0.8rem' }}>Admin <em>Command Center</em></h1>
            <p className="muted">Executive analytics, leads CRM, live activity, site content and services — backed directly by Supabase.</p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.location.reload()}><RefreshCw size={16} aria-hidden="true" /> Refresh</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={signOut}><LogOut size={16} aria-hidden="true" /> Sign Out</button>
          </div>
        </div>

        <div className="admin-shell" style={{ marginTop: '1.6rem' }}>
          <aside className="panel" style={{ padding: '1rem', position: 'sticky', top: '120px' }}>
            <div className="admin-nav">
              {tabs.map((item) => (
                <button key={item.id} type="button" className={tab === item.id ? 'active' : ''} onClick={() => setTab(item.id)}>
                  {item.label}
                </button>
              ))}
            </div>
            <div style={{ marginTop: '1.2rem', paddingTop: '1rem', borderTop: '1px solid var(--line-soft)' }}>
              <p className="tiny muted" style={{ margin: 0 }}>
                Signed in as <strong>{profile?.full_name || user.email}</strong>
              </p>
              <Link className="link-arrow" href="/" style={{ marginTop: '0.6rem' }}>Back to Site <ArrowLeft size={15} aria-hidden="true" /></Link>
            </div>
          </aside>

          <div style={{ display: 'grid', gap: '1.4rem', minWidth: 0 }}>
            {error && <div className="alert alert-error">{error}</div>}
            {message && <div className="alert alert-success">{message}</div>}

            {tab === 'analytics' && (
              <AnalyticsDashboard analytics={analytics} range={range} onRangeChange={setRange} />
            )}

            {tab === 'users' && (
              <div className="panel" style={{ padding: '1.2rem', overflowX: 'auto' }}>
                <h2 style={{ marginTop: 0 }}>Users, roles and free-tool usage</h2>
                <p className="muted small">Signed-in profiles plus anonymous visitor actions from the activity log. Free tools are Lo Shu, horoscope and concierge opens.</p>
                <table className="table">
                  <thead>
                    <tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Actions</th><th>Free tools</th><th>Joined</th></tr>
                  </thead>
                  <tbody>
                    {profiles.map((person) => {
                      const actions = activities.filter((item) => item.user_id === person.id);
                      const tools = actions.filter((item) => String(item.action_type || '').includes('horoscope') || String(item.action_type || '').includes('numerology') || String(item.page_path || '').includes('tools'));
                      return (
                        <tr key={person.id}>
                          <td>{person.full_name || '—'}</td>
                          <td>{person.email}</td>
                          <td>{person.phone || '—'}</td>
                          <td>{person.role}</td>
                          <td>{actions.length}</td>
                          <td>{tools.length}</td>
                          <td>{formatDate(person.created_at)}</td>
                        </tr>
                      );
                    })}
                    {!profiles.length && <tr><td colSpan={7}>No profiles yet. Apply schema.sql if this table is empty.</td></tr>}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'leads' && (
              <>
                <div className="kpi-grid">
                  <div className="kpi-card"><span className="label">Total Leads</span><span className="value">{counts.total}</span><span className="tiny muted">All sources</span></div>
                  <div className="kpi-card"><span className="label">New</span><span className="value">{counts.new}</span><span className="tiny muted">Awaiting contact</span></div>
                  <div className="kpi-card"><span className="label">Scheduled / Paid</span><span className="value">{counts.scheduled}</span><span className="tiny muted">Upcoming or received</span></div>
                  <div className="kpi-card"><span className="label">Closed</span><span className="value">{counts.closed}</span><span className="tiny muted">Completed history</span></div>
                </div>

                <div className="panel" style={{ padding: '1.2rem' }}>
                  <div className="grid grid-2" style={{ gap: '0.8rem' }}>
                    <div className="field">
                      <label htmlFor="admin-search">Search leads</label>
                      <div style={{ position: 'relative' }}>
                        <Search size={17} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} aria-hidden="true" />
                        <input id="admin-search" className="input" style={{ paddingLeft: '2.4rem' }} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, email, service, notes…" />
                      </div>
                    </div>
                    <div className="field">
                      <label htmlFor="admin-status">Filter by status</label>
                      <select id="admin-status" className="input" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                        <option value="all">All statuses</option>
                        {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadCSV(filteredLeads.map((lead) => [lead.id, lead.created_at, lead.full_name, lead.email, lead.phone, lead.dob, lead.tob, lead.pob, lead.user_type, lead.service_name, leadSourceLabel(lead), lead.status, lead.user_query, lead.admin_notes]))}>
                      <Download size={16} aria-hidden="true" /> Export CSV
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setLeads((current) => [...current].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)))}>
                      <RefreshCw size={16} aria-hidden="true" /> Sort Newest
                    </button>
                    <span className="tiny muted" style={{ alignSelf: 'center' }}>{filteredLeads.length} of {leads.length} leads</span>
                  </div>
                </div>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Client &amp; Contact</th>
                        <th>Birth / User Type</th>
                        <th>Service / Source / Query</th>
                        <th>Status</th>
                        <th>Admin Notes</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLeads.length === 0 && (
                        <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>No leads match the current filters.</td></tr>
                      )}
                      {filteredLeads.map((lead) => (
                        <tr key={lead.id}>
                          <td>
                            <strong>{lead.full_name}</strong>
                            <div className="tiny muted">{lead.email}</div>
                            <div className="tiny muted">{lead.phone || '—'}</div>
                          </td>
                          <td>
                            {lead.dob || '—'} {lead.tob ? `, ${lead.tob}` : ''}<br />
                            <span className="tiny muted">{lead.pob || '—'}</span>
                            <div className="tiny muted">{lead.user_type || 'Individual'}</div>
                          </td>
                          <td>
                            <strong>{lead.service_name || 'General'}</strong>
                            <div className="tiny muted" style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                              <span className="badge badge-gold" style={{ padding: '0.2rem 0.5rem', fontSize: '0.68rem' }}>{leadSourceLabel(lead)}</span>
                              <span>{formatDate(lead.created_at)}</span>
                            </div>
                            <p className="small" style={{ margin: '0.4rem 0 0' }}>{lead.user_query || '—'}</p>
                          </td>
                          <td>
                            <select
                              className="input"
                              style={{ minHeight: '38px', padding: '0.4rem 0.6rem', fontSize: '0.8rem' }}
                              value={lead.status}
                              onChange={(event) => updateLead(lead.id, { status: event.target.value })}
                              aria-label={`Status for ${lead.full_name}`}
                            >
                              {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                            </select>
                          </td>
                          <td>
                            <input
                              className="input"
                              style={{ minHeight: '38px', padding: '0.45rem 0.6rem', fontSize: '0.8rem' }}
                              defaultValue={lead.admin_notes || ''}
                              onBlur={(event) => updateLead(lead.id, { admin_notes: event.target.value })}
                              placeholder="Add admin notes…"
                              aria-label={`Admin notes for ${lead.full_name}`}
                            />
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                              <a
                                className="btn btn-secondary btn-sm"
                                href={`https://wa.me/918736066349?text=${encodeURIComponent(`Hello ${lead.full_name}, this is Astro Neelabh Shivam Ji's team regarding your ${lead.service_name || 'consultation'} request (${lead.id}).`)}`}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="WhatsApp lead"
                              >
                                <MessageSquare size={16} aria-hidden="true" />
                              </a>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => setTranscript(lead)}
                                aria-label="View transcript"
                              >
                                <MessageSquare size={16} aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="panel" style={{ padding: '1.2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Lead Pipeline Notes</h3>
                      <p className="small muted" style={{ margin: '0.3rem 0 0' }}>
                        Status flow: New → Contacted → Scheduled → Paid → Closed. Notes save on blur.
                      </p>
                    </div>
                    <span className="badge badge-muted">{filteredLeads.length} visible</span>
                  </div>
                </div>
              </>
            )}

            {tab === 'activity' && (
              <>
                <div className="kpi-grid">
                  <div className="kpi-card"><span className="label">Events Loaded</span><span className="value">{activities.length}</span><span className="tiny muted">Up to 5,000 recent</span></div>
                  <div className="kpi-card"><span className="label">Lead Events</span><span className="value">{activities.filter((item) => item.action_type === 'lead_create').length}</span><span className="tiny muted">Form / concierge / tool</span></div>
                  <div className="kpi-card"><span className="label">Ananya Events</span><span className="value">{activities.filter((item) => String(item.action_type || '').startsWith('concierge_')).length}</span><span className="tiny muted">Chat &amp; handoffs</span></div>
                  <div className="kpi-card"><span className="label">Horoscope Events</span><span className="value">{activities.filter((item) => item.action_type === 'daily_horoscope').length}</span><span className="tiny muted">Intent signals</span></div>
                </div>
                <div className="panel" style={{ padding: '1.2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div>
                      <h2 style={{ fontSize: 'clamp(1.4rem, 1.2rem + 1vw, 1.9rem)', margin: 0 }}>User Activity Feed</h2>
                      <p className="small muted" style={{ margin: '0.3rem 0 0' }}>Intent signals from the concierge, tools, bookings and portal.</p>
                    </div>
                    <div className="an-range" role="group" aria-label="Filter activity">
                      {activityFilters.map((filter) => (
                        <button key={filter.id} type="button" className={activityFilter === filter.id ? 'active' : ''} onClick={() => setActivityFilter(filter.id)}>
                          {filter.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Actor</th>
                        <th>Action</th>
                        <th>Metadata</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleActivities.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem' }}>No activity matches this filter.</td></tr>}
                      {visibleActivities.map((item) => (
                        <tr key={item.id}>
                          <td className="tiny">{new Date(item.created_at).toLocaleString('en-GB')}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                              <span className="badge badge-muted"><UserRound size={13} aria-hidden="true" /></span>
                              <span>{item.user_email || item.user_id || 'Anonymous'}</span>
                            </div>
                          </td>
                          <td><strong>{item.action_type}</strong></td>
                          <td className="tiny"><pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{JSON.stringify(item.metadata, null, 2)}</pre></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {tab === 'content' && (
              <>
                <div className="kpi-grid">
                  <div className="kpi-card"><span className="label">Gallery Images</span><span className="value">{gallery.length}</span><span className="tiny muted">Public gallery photos</span></div>
                  <div className="kpi-card"><span className="label">Service Images</span><span className="value">{serviceImageEntries.filter((entry) => entry.src).length}</span><span className="tiny muted">WebP visuals</span></div>
                  <div className="kpi-card"><span className="label">Service Pages</span><span className="value">{editableServiceSlugs.length}</span><span className="tiny muted">Editable page text</span></div>
                  <div className="kpi-card"><span className="label">Content Fields</span><span className="value">{Object.keys(content).length}</span><span className="tiny muted">Live CMS keys</span></div>
                </div>

                <div className="panel" style={{ padding: 'clamp(1rem, 2vw, 1.5rem)', position: 'sticky', top: '96px', zIndex: 5 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div>
                      <h2 style={{ fontSize: 'clamp(1.4rem, 1.2rem + 1vw, 1.9rem)', margin: 0 }}>Website Manager</h2>
                      <p className="small muted" style={{ margin: '0.3rem 0 0' }}>
                        Change any text, image, gallery photo or service page — uploads save to Supabase and go live after you click Save All Changes.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <Link className="btn btn-secondary btn-sm" href="/" target="_blank">View Website</Link>
                      <button type="button" className="btn btn-primary btn-sm" onClick={saveContent} disabled={saving}>
                        <Save size={16} aria-hidden="true" /> {saving ? 'Saving…' : 'Save All Changes'}
                      </button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                    {[
                      ['text', 'Text & Contact'],
                      ['images', 'All Images'],
                      ['pages', 'Service Pages'],
                      ['gallery', 'Gallery']
                    ].map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        className={`btn btn-sm ${cmsSection === id ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setCmsSection(id)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {cmsSection === 'text' && (
                  <div style={{ display: 'grid', gap: '1.2rem' }}>
                    <div className="panel" style={{ padding: 'clamp(1.1rem, 2vw, 1.6rem)' }}>
                      <h3 style={{ marginTop: 0 }}>Brand &amp; Identity</h3>
                      <p className="small muted" style={{ marginTop: 0 }}>Shown in the header and footer across the whole site.</p>
                      <div className="grid grid-2">
                        <div className="field">
                          <label htmlFor="cms-brand-name">Brand Name</label>
                          <input id="cms-brand-name" className="input" value={content.brand_name || ''} onChange={(e) => setContent((current) => ({ ...current, brand_name: e.target.value }))} />
                        </div>
                        <div className="field">
                          <label htmlFor="cms-brand-tagline">Brand Tagline</label>
                          <input id="cms-brand-tagline" className="input" value={content.brand_tagline || ''} onChange={(e) => setContent((current) => ({ ...current, brand_tagline: e.target.value }))} />
                        </div>
                      </div>
                    </div>

                    <div className="panel" style={{ padding: 'clamp(1.1rem, 2vw, 1.6rem)' }}>
                      <h3 style={{ marginTop: 0 }}>Home Page Text</h3>
                      <div className="grid grid-2">
                        <div className="field" style={{ gridColumn: '1 / -1' }}>
                          <label htmlFor="cms-hero-title">Hero Title</label>
                          <input id="cms-hero-title" className="input" value={content.hero_title || ''} onChange={(e) => setContent((current) => ({ ...current, hero_title: e.target.value }))} />
                          <span className="tiny muted">Tip: wrap words in &lt;em&gt;...&lt;/em&gt; to highlight them in gold italic.</span>
                        </div>
                        <div className="field" style={{ gridColumn: '1 / -1' }}>
                          <label htmlFor="cms-hero-sub">Hero Subtitle</label>
                          <textarea id="cms-hero-sub" className="input" style={{ minHeight: '90px' }} value={content.hero_subtitle || ''} onChange={(e) => setContent((current) => ({ ...current, hero_subtitle: e.target.value }))} />
                        </div>
                      </div>
                    </div>

                    <div className="panel" style={{ padding: 'clamp(1.1rem, 2vw, 1.6rem)' }}>
                      <h3 style={{ marginTop: 0 }}>About Page Biography</h3>
                      <div className="field">
                        <label htmlFor="cms-about-bio">About Biography</label>
                        <textarea id="cms-about-bio" className="input" style={{ minHeight: '130px' }} value={content.about_bio || ''} onChange={(e) => setContent((current) => ({ ...current, about_bio: e.target.value }))} />
                        <span className="tiny muted">Displayed on /about and /about-me.</span>
                      </div>
                    </div>

                    <div className="panel" style={{ padding: 'clamp(1.1rem, 2vw, 1.6rem)' }}>
                      <h3 style={{ marginTop: 0 }}>Contact Details &amp; Social Links</h3>
                      <div className="grid grid-2">
                        <div className="field">
                          <label htmlFor="cms-whatsapp">WhatsApp / Phone</label>
                          <input id="cms-whatsapp" className="input" value={content.whatsapp_number || ''} onChange={(e) => setContent((current) => ({ ...current, whatsapp_number: e.target.value }))} />
                        </div>
                        <div className="field">
                          <label htmlFor="cms-email">Contact Email</label>
                          <input id="cms-email" className="input" type="email" value={content.contact_email || ''} onChange={(e) => setContent((current) => ({ ...current, contact_email: e.target.value }))} />
                        </div>
                        <div className="field">
                          <label htmlFor="cms-hours">Consultation Hours</label>
                          <input id="cms-hours" className="input" value={content.consultation_hours || ''} onChange={(e) => setContent((current) => ({ ...current, consultation_hours: e.target.value }))} />
                        </div>
                        <div className="field">
                          <label htmlFor="cms-admin-email">Admin Email</label>
                          <input id="cms-admin-email" className="input" type="email" value={content.admin_email || ''} onChange={(e) => setContent((current) => ({ ...current, admin_email: e.target.value }))} />
                        </div>
                        <div className="field">
                          <label htmlFor="cms-instagram">Instagram URL</label>
                          <input id="cms-instagram" className="input" value={content.instagram_url || ''} onChange={(e) => setContent((current) => ({ ...current, instagram_url: e.target.value }))} />
                        </div>
                        <div className="field">
                          <label htmlFor="cms-youtube">YouTube URL</label>
                          <input id="cms-youtube" className="input" value={content.youtube_url || ''} onChange={(e) => setContent((current) => ({ ...current, youtube_url: e.target.value }))} />
                        </div>
                        <div className="field">
                          <label htmlFor="cms-facebook">Facebook URL</label>
                          <input id="cms-facebook" className="input" value={content.facebook_url || ''} onChange={(e) => setContent((current) => ({ ...current, facebook_url: e.target.value }))} />
                        </div>
                        <div className="field">
                          <label htmlFor="cms-astrosage">AstroSage URL</label>
                          <input id="cms-astrosage" className="input" value={content.astrosage_url || ''} onChange={(e) => setContent((current) => ({ ...current, astrosage_url: e.target.value }))} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {cmsSection === 'images' && (
                  <>
                    <div className="panel" style={{ padding: 'clamp(1.1rem, 2vw, 1.6rem)' }}>
                      <h3 style={{ marginTop: 0 }}>Main Website Images</h3>
                      <p className="small muted" style={{ marginTop: 0 }}>Upload a new image or paste an image URL. Preview updates instantly; click Save All Changes to publish.</p>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                        <ContentImageCard
                          title="Hero Portrait"
                          hint="Home page main photo"
                          value={content.hero_image_url}
                          folder="hero"
                          onUpload={uploadFile}
                          onChange={(url) => setContent((current) => ({ ...current, hero_image_url: url }))}
                          onError={setError}
                        />
                        <ContentImageCard
                          title="About Portrait"
                          hint="Used on /about and /about-me"
                          value={content.about_image_url}
                          folder="about"
                          onUpload={uploadFile}
                          onChange={(url) => setContent((current) => ({ ...current, about_image_url: url }))}
                          onError={setError}
                        />
                        <ContentImageCard
                          title="Lineage / Research Image"
                          hint="About page research desk photo"
                          value={content.lineage_image_url}
                          folder="lineage"
                          onUpload={uploadFile}
                          onChange={(url) => setContent((current) => ({ ...current, lineage_image_url: url }))}
                          onError={setError}
                        />
                        <ContentImageCard
                          title="Brand Logo"
                          hint="Header and footer logo"
                          value={content.logo_url}
                          aspect="1 / 1"
                          folder="logo"
                          onUpload={uploadFile}
                          onChange={(url) => setContent((current) => ({ ...current, logo_url: url }))}
                          onError={setError}
                        />
                        <ContentImageCard
                          title="Ananya / Siddhi Avatar"
                          hint="Concierge chat avatar"
                          value={content.concierge_avatar_url}
                          aspect="1 / 1"
                          folder="concierge"
                          onUpload={uploadFile}
                          onChange={(url) => setContent((current) => ({ ...current, concierge_avatar_url: url }))}
                          onError={setError}
                        />
                      </div>
                    </div>

                    <div className="panel" style={{ padding: 'clamp(1.1rem, 2vw, 1.6rem)' }}>
                      <h3 style={{ marginTop: 0 }}>Service &amp; Page Images</h3>
                      <p className="small muted" style={{ marginTop: 0 }}>Each service has its own dedicated image used on cards, pricing and service pages. Replace or update alt text below.</p>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                        {serviceImageEntries.map((entry) => (
                          <div key={entry.key} className="panel" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                            <strong style={{ color: 'var(--maroon)', fontFamily: 'var(--font-display)' }}>{entry.label}</strong>
                            <div style={{ width: '100%', aspectRatio: '4 / 3', borderRadius: '10px', overflow: 'hidden', background: 'var(--gold-pale)', border: '1px solid var(--line)' }}>
                              {entry.src ? <img src={entry.src} alt={entry.alt || entry.label} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
                            </div>
                            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', justifyContent: 'center' }}>
                              <Upload size={15} aria-hidden="true" /> Upload New Image
                              <input
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={async (event) => {
                                  const file = event.target.files?.[0];
                                  if (!file) return;
                                  try {
                                    const url = await uploadFile(file, 'services');
                                    setServiceImageMap((current) => ({
                                      ...current,
                                      [entry.key]: { ...(current[entry.key] || {}), src: url, alt: current[entry.key]?.alt || entry.label }
                                    }));
                                  } catch (err) {
                                    setError(err.message);
                                  } finally {
                                    event.target.value = '';
                                  }
                                }}
                              />
                            </label>
                            <input
                              className="input"
                              style={{ fontSize: '0.8rem' }}
                              value={entry.src}
                              placeholder="Image URL"
                              aria-label={`${entry.label} image URL`}
                              onChange={(event) => setServiceImageMap((current) => ({
                                ...current,
                                [entry.key]: { ...(current[entry.key] || {}), src: event.target.value }
                              }))}
                            />
                            <input
                              className="input"
                              style={{ fontSize: '0.8rem' }}
                              value={entry.alt}
                              placeholder="Image description (alt text)"
                              aria-label={`${entry.label} alt text`}
                              onChange={(event) => setServiceImageMap((current) => ({
                                ...current,
                                [entry.key]: { ...(current[entry.key] || {}), alt: event.target.value }
                              }))}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {cmsSection === 'pages' && (() => {
                  const defaults = servicePages[selectedServicePage] || {};
                  const merged = { ...defaults, ...(pageContent[selectedServicePage] || {}) };
                  const setField = (field, value) => setPageContent((current) => ({
                    ...current,
                    [selectedServicePage]: { ...(current[selectedServicePage] || {}), [field]: value }
                  }));
                  return (
                    <div className="panel" style={{ padding: 'clamp(1.1rem, 2vw, 1.6rem)' }}>
                      <h3 style={{ marginTop: 0 }}>Service Page Text Editor</h3>
                      <p className="small muted" style={{ marginTop: 0 }}>Select a service page and edit its headline, intro, highlights, deliverables, process, FAQs and note. Leave a field untouched to keep the original text.</p>
                      <div className="field" style={{ maxWidth: '460px', marginTop: '0.9rem' }}>
                        <label htmlFor="cms-page-select">Choose service page</label>
                        <select id="cms-page-select" className="input" value={selectedServicePage} onChange={(event) => setSelectedServicePage(event.target.value)}>
                          {editableServiceSlugs.map((slug) => (
                            <option key={slug} value={slug}>{servicePages[slug].title} ({slug})</option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-2" style={{ marginTop: '1.1rem' }}>
                        <div className="field">
                          <label htmlFor="cms-page-eyebrow">Eyebrow / Badge</label>
                          <input id="cms-page-eyebrow" className="input" value={merged.eyebrow || ''} onChange={(event) => setField('eyebrow', event.target.value)} />
                        </div>
                        <div className="field">
                          <label htmlFor="cms-page-title">Page Title</label>
                          <input id="cms-page-title" className="input" value={merged.title || ''} onChange={(event) => setField('title', event.target.value)} />
                        </div>
                        <div className="field" style={{ gridColumn: '1 / -1' }}>
                          <label htmlFor="cms-page-intro">Intro Paragraph</label>
                          <textarea id="cms-page-intro" className="input" style={{ minHeight: '110px' }} value={merged.intro || ''} onChange={(event) => setField('intro', event.target.value)} />
                        </div>
                        <div className="field">
                          <label htmlFor="cms-page-highlights">Highlights (one per line)</label>
                          <textarea id="cms-page-highlights" className="input" style={{ minHeight: '130px' }} value={(merged.highlights || []).join('\n')} onChange={(event) => setField('highlights', event.target.value.split('\n').map((item) => item.trim()).filter(Boolean))} />
                        </div>
                        <div className="field">
                          <label htmlFor="cms-page-includes">What You Receive (one per line)</label>
                          <textarea id="cms-page-includes" className="input" style={{ minHeight: '130px' }} value={(merged.includes || []).join('\n')} onChange={(event) => setField('includes', event.target.value.split('\n').map((item) => item.trim()).filter(Boolean))} />
                        </div>
                        <div className="field">
                          <label htmlFor="cms-page-process">How It Works (one per line)</label>
                          <textarea id="cms-page-process" className="input" style={{ minHeight: '130px' }} value={(merged.process || []).join('\n')} onChange={(event) => setField('process', event.target.value.split('\n').map((item) => item.trim()).filter(Boolean))} />
                        </div>
                        <div className="field">
                          <label htmlFor="cms-page-note">Disclaimer / Note</label>
                          <textarea id="cms-page-note" className="input" style={{ minHeight: '130px' }} value={merged.note || ''} onChange={(event) => setField('note', event.target.value)} />
                        </div>
                      </div>

                      <div style={{ marginTop: '1.3rem' }}>
                        <h4 style={{ marginBottom: '0.5rem' }}>FAQs</h4>
                        {(merged.faq || []).map((item, index) => (
                          <div key={index} className="panel" style={{ padding: '0.9rem', marginTop: '0.6rem' }}>
                            <div className="field">
                              <label className="tiny">Question {index + 1}</label>
                              <input
                                className="input"
                                value={item.q || ''}
                                onChange={(event) => {
                                  const nextFaq = [...(merged.faq || [])];
                                  nextFaq[index] = { ...nextFaq[index], q: event.target.value };
                                  setField('faq', nextFaq);
                                }}
                              />
                            </div>
                            <div className="field" style={{ marginTop: '0.5rem' }}>
                              <label className="tiny">Answer {index + 1}</label>
                              <textarea
                                className="input"
                                value={item.a || ''}
                                onChange={(event) => {
                                  const nextFaq = [...(merged.faq || [])];
                                  nextFaq[index] = { ...nextFaq[index], a: event.target.value };
                                  setField('faq', nextFaq);
                                }}
                              />
                            </div>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ marginTop: '0.4rem' }}
                              onClick={() => setField('faq', (merged.faq || []).filter((_, faqIndex) => faqIndex !== index))}
                            >
                              <X size={14} aria-hidden="true" /> Remove FAQ
                            </button>
                          </div>
                        ))}
                        <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: '0.6rem' }} onClick={() => setField('faq', [...(merged.faq || []), { q: '', a: '' }])}>
                          <Plus size={15} aria-hidden="true" /> Add FAQ
                        </button>
                      </div>

                      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '1.2rem' }}>
                        <Link className="btn btn-secondary btn-sm" href={`/${selectedServicePage}`} target="_blank">Preview Page</Link>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => setPageContent((current) => {
                            const next = { ...current };
                            delete next[selectedServicePage];
                            return next;
                          })}
                        >
                          Reset This Page to Default
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {cmsSection === 'gallery' && (
                  <div className="panel" style={{ padding: 'clamp(1.1rem, 2vw, 1.6rem)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                      <div>
                        <h3 style={{ margin: 0 }}>Gallery Manager</h3>
                        <p className="small muted" style={{ margin: '0.3rem 0 0' }}>Edit titles, captions, replace photos or remove items. Click Save All Changes to publish.</p>
                      </div>
                      <span className="badge badge-muted">{gallery.length} images</span>
                    </div>

                    <div style={{ display: 'grid', gap: '0.9rem', marginTop: '1rem' }}>
                      {gallery.map((item, index) => (
                        <div key={item.id || index} className="panel" style={{ padding: '1rem', display: 'grid', gridTemplateColumns: '120px minmax(0, 1fr)', gap: '1rem', alignItems: 'start' }}>
                          <div style={{ width: '120px', aspectRatio: '4 / 5', borderRadius: '10px', overflow: 'hidden', background: 'var(--gold-pale)', border: '1px solid var(--line)' }}>
                            {item.url ? <img src={item.url} alt={item.alt || item.title} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
                          </div>
                          <div>
                            <div className="grid grid-2" style={{ gap: '0.6rem' }}>
                              <div className="field">
                                <label className="tiny">Title</label>
                                <input className="input" value={item.title || ''} onChange={(event) => updateGalleryItem(index, { title: event.target.value })} />
                              </div>
                              <div className="field">
                                <label className="tiny">Caption</label>
                                <input className="input" value={item.caption || ''} onChange={(event) => updateGalleryItem(index, { caption: event.target.value })} />
                              </div>
                            </div>
                            <div className="field" style={{ marginTop: '0.5rem' }}>
                              <label className="tiny">Image URL or replace with upload</label>
                              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <input className="input" style={{ flex: 1, minWidth: '200px' }} value={item.url || ''} onChange={(event) => updateGalleryItem(index, { url: event.target.value })} />
                                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                                  <Upload size={15} aria-hidden="true" /> Replace
                                  <input
                                    type="file"
                                    hidden
                                    accept="image/*"
                                    onChange={async (event) => {
                                      const file = event.target.files?.[0];
                                      if (!file) return;
                                      try {
                                        const url = await uploadFile(file, 'gallery');
                                        updateGalleryItem(index, { url });
                                      } catch (err) {
                                        setError(err.message);
                                      } finally {
                                        event.target.value = '';
                                      }
                                    }}
                                  />
                                </label>
                              </div>
                            </div>
                            <button type="button" className="btn btn-ghost btn-sm" style={{ marginTop: '0.5rem' }} onClick={() => removeGalleryImage(item.id)}>
                              <X size={15} aria-hidden="true" /> Remove image
                            </button>
                          </div>
                        </div>
                      ))}
                      {!gallery.length && <p className="small muted">No gallery images yet. Add your first photo below.</p>}
                    </div>

                    <form onSubmit={addGalleryImage} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.7rem', marginTop: '1.2rem', alignItems: 'end', paddingTop: '1.1rem', borderTop: '1px solid var(--line-soft)' }}>
                      <div className="field">
                        <label className="tiny">New image title</label>
                        <input name="title" className="input" placeholder="e.g., Prayagraj Morning" />
                      </div>
                      <div className="field">
                        <label className="tiny">Caption</label>
                        <input name="caption" className="input" placeholder="Short caption" />
                      </div>
                      <div className="field">
                        <label className="tiny">Image file</label>
                        <input name="file" type="file" accept="image/*" className="input" required />
                      </div>
                      <button type="submit" className="btn btn-secondary" disabled={saving}>
                        <ImagePlus size={16} aria-hidden="true" /> Add Gallery Image
                      </button>
                    </form>
                    <details style={{ marginTop: '0.9rem' }}>
                      <summary className="small" style={{ cursor: 'pointer', color: 'var(--maroon)', fontWeight: 800 }}>Advanced: edit gallery JSON</summary>
                      <textarea className="input" style={{ marginTop: '0.6rem', minHeight: '140px', fontFamily: 'monospace' }} defaultValue={JSON.stringify(gallery, null, 2)} onBlur={(event) => {
                        try {
                          setGallery(JSON.parse(event.target.value));
                        } catch {
                          setError('Gallery JSON is invalid.');
                        }
                      }} />
                    </details>
                  </div>
                )}
              </>
            )}

            {tab === 'services' && (
              <>
                <div className="kpi-grid">
                  <div className="kpi-card"><span className="label">Services</span><span className="value">{services.length}</span><span className="tiny muted">Live catalogue</span></div>
                  <div className="kpi-card"><span className="label">Featured</span><span className="value">{services.filter((service) => service.is_featured).length}</span><span className="tiny muted">Home highlights</span></div>
                  <div className="kpi-card"><span className="label">Active</span><span className="value">{services.filter((service) => service.is_active).length}</span><span className="tiny muted">Publicly visible</span></div>
                </div>

                <div className="panel" style={{ padding: 'clamp(1.2rem, 2vw, 1.8rem)' }}>
                  <h2 style={{ fontSize: 'clamp(1.4rem, 1.2rem + 1vw, 1.9rem)' }}>Services Manager</h2>
                  <p className="small muted">Edit prices, toggles and details. New services appear in booking and the catalogue after saving.</p>

                  <div className="table-wrap" style={{ marginTop: '1rem' }}>
                    <table>
                      <thead>
                        <tr>
                          <th>Service / Category</th>
                          <th>INR</th>
                          <th>USD</th>
                          <th>Mins</th>
                          <th>Page Slug</th>
                          <th>Featured / Active</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {services.map((service) => (
                          <tr key={service.id}>
                            <td>
                              <input
                                className="input"
                                style={{ minHeight: '38px', marginBottom: '0.35rem' }}
                                defaultValue={service.title}
                                onBlur={(event) => updateService(service, { title: event.target.value })}
                                aria-label="Service title"
                              />
                              <select
                                className="input"
                                style={{ minHeight: '34px', fontSize: '0.78rem' }}
                                defaultValue={service.category}
                                onChange={(event) => updateService(service, { category: event.target.value })}
                                aria-label="Service category"
                              >
                                <option value="individual">individual</option>
                                <option value="business">business</option>
                              </select>
                            </td>
                            <td><input className="input" style={{ minHeight: '38px' }} type="number" defaultValue={service.price_inr} onBlur={(event) => updateService(service, { price_inr: Number(event.target.value) || 0 })} aria-label="INR price" /></td>
                            <td><input className="input" style={{ minHeight: '38px' }} type="number" defaultValue={service.price_usd} onBlur={(event) => updateService(service, { price_usd: Number(event.target.value) || 0 })} aria-label="USD price" /></td>
                            <td><input className="input" style={{ minHeight: '38px' }} type="number" defaultValue={service.duration_mins} onBlur={(event) => updateService(service, { duration_mins: Number(event.target.value) || 0 })} aria-label="Duration minutes" /></td>
                            <td><input className="input" style={{ minHeight: '38px' }} defaultValue={service.page_slug || ''} onBlur={(event) => updateService(service, { page_slug: event.target.value || null })} aria-label="Page slug" /></td>
                            <td>
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <label className="tiny" style={{ display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                                  <input type="checkbox" defaultChecked={service.is_featured} onChange={(event) => updateService(service, { is_featured: event.target.checked })} /> Featured
                                </label>
                                <label className="tiny" style={{ display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                                  <input type="checkbox" defaultChecked={service.is_active} onChange={(event) => updateService(service, { is_active: event.target.checked })} /> Active
                                </label>
                              </div>
                            </td>
                            <td>
                              <button type="button" className="btn btn-secondary btn-sm" onClick={() => updateService(service, {})}>
                                <Save size={15} aria-hidden="true" /> Save
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="panel" style={{ padding: 'clamp(1.2rem, 2vw, 1.8rem)' }}>
                  <h2 style={{ fontSize: 'clamp(1.4rem, 1.2rem + 1vw, 1.9rem)' }}>Create a Service</h2>
                  <form onSubmit={createService} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.8rem', marginTop: '1rem' }}>
                    <div className="field" style={{ gridColumn: '1 / -1' }}>
                      <label htmlFor="new-service-title">Title *</label>
                      <input id="new-service-title" className="input" value={newService.title} onChange={(e) => setNewService((current) => ({ ...current, title: e.target.value }))} required />
                    </div>
                    <div className="field">
                      <label htmlFor="new-service-category">Category</label>
                      <select id="new-service-category" className="input" value={newService.category} onChange={(e) => setNewService((current) => ({ ...current, category: e.target.value }))}>
                        <option value="individual">individual</option>
                        <option value="business">business</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="new-service-discipline">Discipline</label>
                      <select id="new-service-discipline" className="input" value={newService.discipline} onChange={(e) => setNewService((current) => ({ ...current, discipline: e.target.value }))}>
                        {disciplines.map((item) => <option key={item} value={item}>{item}</option>)}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="new-service-inr">Price INR</label>
                      <input id="new-service-inr" className="input" type="number" min="0" value={newService.price_inr} onChange={(e) => setNewService((current) => ({ ...current, price_inr: e.target.value }))} />
                    </div>
                    <div className="field">
                      <label htmlFor="new-service-usd">Price USD</label>
                      <input id="new-service-usd" className="input" type="number" min="0" value={newService.price_usd} onChange={(e) => setNewService((current) => ({ ...current, price_usd: e.target.value }))} />
                    </div>
                    <div className="field">
                      <label htmlFor="new-service-duration">Duration (mins)</label>
                      <input id="new-service-duration" className="input" type="number" min="0" value={newService.duration_mins} onChange={(e) => setNewService((current) => ({ ...current, duration_mins: e.target.value }))} />
                    </div>
                    <div className="field">
                      <label htmlFor="new-service-slug">Page Slug (optional)</label>
                      <input id="new-service-slug" className="input" value={newService.page_slug} onChange={(e) => setNewService((current) => ({ ...current, page_slug: e.target.value }))} placeholder="e.g., career-wealth" />
                    </div>
                    <div className="field">
                      <label htmlFor="new-service-desc">Short Description</label>
                      <input id="new-service-desc" className="input" value={newService.short_desc} onChange={(e) => setNewService((current) => ({ ...current, short_desc: e.target.value }))} />
                    </div>
                    <div className="field">
                      <label className="tiny" style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        <input type="checkbox" checked={newService.is_featured} onChange={(e) => setNewService((current) => ({ ...current, is_featured: e.target.checked }))} /> Featured
                      </label>
                    </div>
                    <div className="field">
                      <label className="tiny" style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        <input type="checkbox" checked={newService.is_active} onChange={(e) => setNewService((current) => ({ ...current, is_active: e.target.checked }))} /> Active
                      </label>
                    </div>
                    <div className="field" style={{ gridColumn: '1 / -1' }}>
                      <button type="submit" className="btn btn-primary" disabled={saving}>
                        <Plus size={17} aria-hidden="true" /> {saving ? 'Creating…' : 'Create Service'}
                      </button>
                    </div>
                  </form>
                </div>
              </>
            )}

            {tab === 'blog' && (
              <>
                <div className="panel" style={{ padding: '1.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: '1.35rem' }}>Daily Editorial Desk</h2>
                      <p className="small muted" style={{ margin: '0.4rem 0 0' }}>
                        A keyword-rich, high-end article publishes automatically every day at 6:00 AM IST (00:30 UTC via Vercel Cron) as “Astro Neelabh Shivam Ji Team”, using free LLM failover (Gemini → Groq → Agnes).
                      </p>
                    </div>
                    <button type="button" className="btn btn-gold btn-sm" onClick={generateTodayBlog} disabled={generatingBlog}>
                      <Sparkles size={16} aria-hidden="true" /> {generatingBlog ? 'Generating…' : 'Generate / Verify Today’s Article'}
                    </button>
                  </div>
                </div>
                <div className="panel" style={{ padding: '1.2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Published Articles</h3>
                    <span className="badge badge-gold">{posts.length} posts</span>
                  </div>
                  {posts.length === 0 ? (
                    <p className="small muted">No articles yet. Click “Generate / Verify Today’s Article” to publish the first one.</p>
                  ) : (
                    <div style={{ display: 'grid', gap: '0.7rem' }}>
                      {posts.map((post) => (
                        <div key={post.id} className="kpi-card" style={{ display: 'flex', justifyContent: 'space-between', gap: '0.8rem', alignItems: 'center', flexWrap: 'wrap' }}>
                          <div style={{ minWidth: 0 }}>
                            <strong style={{ display: 'block', color: 'var(--maroon)' }}>{post.title}</strong>
                            <span className="tiny muted">{post.category} · {post.author} · {post.published_at ? new Date(post.published_at).toLocaleDateString('en-GB') : ''} · {post.generated_by}</span>
                          </div>
                          <Link className="btn btn-secondary btn-sm" href={`/blog/${post.slug}`} target="_blank">View <ArrowLeft size={14} style={{ transform: 'rotate(180deg)' }} aria-hidden="true" /></Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {tab === 'security' && (
              <>
                <div className="panel" style={{ padding: 'clamp(1.2rem, 2vw, 1.8rem)' }}>
                  <div style={{ display: 'flex', gap: '0.7rem', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <ShieldCheck size={22} color="var(--gold)" aria-hidden="true" />
                    <h2 style={{ margin: 0, fontSize: 'clamp(1.4rem, 1.2rem + 1vw, 1.9rem)' }}>Security Settings</h2>
                  </div>
                  <p className="small muted" style={{ marginTop: 0 }}>
                    Manage your admin sign-in password. Changes apply immediately to <strong>{user.email}</strong>.
                  </p>

                  <div className="kpi-card" style={{ marginTop: '1rem', background: 'var(--gold-pale)', borderTopColor: 'var(--gold)' }}>
                    <span className="label">Signed-in admin</span>
                    <strong style={{ display: 'block', marginTop: '0.35rem', color: 'var(--maroon)' }}>{profile?.full_name || 'Admin'}</strong>
                    <span className="small muted">{user.email}</span>
                  </div>

                  <form onSubmit={updateAdminPassword} style={{ marginTop: '1.4rem', maxWidth: '560px' }}>
                    <div className="field">
                      <label htmlFor="sec-new-password">New password</label>
                      <div style={{ position: 'relative' }}>
                        <input
                          id="sec-new-password"
                          className="input"
                          type={securityForm.show ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={securityForm.password}
                          onChange={(event) => setSecurityForm((current) => ({ ...current, password: event.target.value }))}
                          placeholder="Enter a strong new password"
                          style={{ paddingRight: '3rem' }}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setSecurityForm((current) => ({ ...current, show: !current.show }))}
                          aria-label={securityForm.show ? 'Hide password' : 'Show password'}
                          style={{ position: 'absolute', right: '0.6rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 0, color: 'var(--muted)', cursor: 'pointer' }}
                        >
                          {securityForm.show ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                    <div className="field" style={{ marginTop: '0.9rem' }}>
                      <label htmlFor="sec-confirm-password">Confirm new password</label>
                      <input
                        id="sec-confirm-password"
                        className="input"
                        type={securityForm.show ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={securityForm.confirm}
                        onChange={(event) => setSecurityForm((current) => ({ ...current, confirm: event.target.value }))}
                        placeholder="Re-enter the new password"
                        required
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.45rem', marginTop: '0.9rem' }}>
                      {passwordChecks.map((check) => (
                        <span key={check.label} className="tiny" style={{ color: check.ok ? 'var(--success)' : 'var(--muted)', fontWeight: check.ok ? 800 : 500 }}>
                          {check.ok ? '✓' : '○'} {check.label}
                        </span>
                      ))}
                    </div>

                    <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap', marginTop: '1.2rem' }}>
                      <button type="submit" className="btn btn-primary" disabled={securityBusy}>
                        <KeyRound size={17} aria-hidden="true" /> {securityBusy ? 'Updating…' : 'Update Admin Password'}
                      </button>
                      <button type="button" className="btn btn-secondary" onClick={generateStrongPassword} disabled={securityBusy}>
                        <Sparkles size={17} aria-hidden="true" /> Generate Strong Password
                      </button>
                    </div>
                    <p className="tiny muted" style={{ marginTop: '0.9rem' }}>
                      For security, passwords are never stored in the website code or database — Supabase Auth stores them encrypted.
                    </p>
                  </form>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {transcript && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setTranscript(null)}>
          <div className="lightbox-content" onClick={(event) => event.stopPropagation()} style={{ padding: '1.2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Transcript: {transcript.full_name}</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setTranscript(null)}><X size={18} aria-hidden="true" /> Close</button>
            </div>
            <pre style={{ whiteSpace: 'pre-wrap', background: 'var(--cream)', border: '1px solid var(--line-soft)', borderRadius: '10px', padding: '1rem', marginTop: '1rem', maxHeight: '60vh', overflow: 'auto' }}>
              {transcript.chat_transcript || 'No chat transcript was stored for this lead.'}
            </pre>
          </div>
        </div>
      )}
    </section>
  );
}