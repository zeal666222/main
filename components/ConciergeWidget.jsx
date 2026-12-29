'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, MessageCircle, Phone, Send, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useSiteData } from '@/lib/site-data';
import { whatsappUrl } from '@/lib/utils';

const SERVICE_MAP = {
  business_astrology: 'Business & Founder Astrology',
  marriage: 'Marriage & Kundli Matching',
  numerology: 'Personal Numerology',
  muhurat: 'Muhurat & Auspicious Timing',
  vastu: 'Vastu & Spatial Energy',
  btr: 'Birth Time Rectification (BTR)',
  career: 'Career & Wealth Timing',
  pending_karma: 'Past Life & Pending Karma Reading'
};

const QUICK_REPLIES = [
  'Pending Karma',
  'Business & Founder',
  'Marriage & Kundli',
  'Numerology',
  'Muhurat'
];

export default function ConciergeWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    if (typeof window === 'undefined') return [];
    try { return JSON.parse(localStorage.getItem('ka_concierge_msgs') || '[]'); } catch { return []; }
  });
  const [input, setInput] = useState('');
  const [draft, setDraft] = useState(() => {
    if (typeof window === 'undefined') return { name: '', intent: null, intentLabel: '', userType: 'Individual', dob: '', tob: '', pob: '', email: '', phone: '', query: '' };
    try { const v = JSON.parse(localStorage.getItem('ka_concierge_draft') || 'null'); return v || { name: '', intent: null, intentLabel: '', userType: 'Individual', dob: '', tob: '', pob: '', email: '', phone: '', query: '' }; } catch { return { name: '', intent: null, intentLabel: '', userType: 'Individual', dob: '', tob: '', pob: '', email: '', phone: '', query: '' }; }
  });
  const [saving, setSaving] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState('');
  const [finished, setFinished] = useState(false);
  const [handoff, setHandoff] = useState(null);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const { content } = useSiteData();
  const avatar = content.concierge_avatar_url || '/images/ananya.png';

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 250);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, open, thinking]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try { localStorage.setItem('ka_concierge_msgs', JSON.stringify(messages)); } catch {}
    try { localStorage.setItem('ka_concierge_draft', JSON.stringify(draft)); } catch {}
  }, [messages, draft]);

  const append = (role, content) => setMessages((current) => [...current, { role, content }]);

  const startGreeting = () => {
    append('bot', "Namaste. I'm Ananya, Neelabh Ji's personal concierge. I'm right here with you. May I have your full name, and tell me gently what you are seeking clarity on?");
  };

  const clearChat = () => {
    setMessages([]);
    setDraft({ name: '', intent: null, intentLabel: '', userType: 'Individual', dob: '', tob: '', pob: '', email: '', phone: '', query: '' });
    setFinished(false);
    setHandoff(null);
    setError('');
    if (typeof window !== 'undefined') {
      try { localStorage.removeItem('ka_concierge_msgs'); } catch {}
      try { localStorage.removeItem('ka_concierge_draft'); } catch {}
    }
    setTimeout(startGreeting, 120);
  };

  const openWidget = () => {
    setOpen(true);
    if (messages.length === 0) setTimeout(startGreeting, 120);
  };

  const saveLead = async (transcript) => {
    setSaving(true);
    setError('');
    const payload = {
      full_name: draft.name,
      email: draft.email,
      phone: draft.phone || null,
      dob: draft.dob || null,
      tob: draft.tob || null,
      pob: draft.pob || null,
      user_type: draft.userType,
      service_name: draft.intentLabel ? (SERVICE_MAP[draft.intent] || draft.intentLabel) : 'Full Consultation (Holistic)',
      service_category: draft.intent === 'business_astrology' || draft.intent === 'vastu' || draft.intent === 'muhurat' ? 'business' : 'individual',
      user_query: draft.query || draft.intentLabel || 'Consultation enquiry',
      chat_transcript: transcript,
      lead_source: 'ai_concierge'
    };
    try {
      const response = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Unable to save your enquiry');
      setHandoff({ leadId: data.lead?.id || 'received', name: draft.name, phone: draft.phone, email: draft.email });
      setFinished(true);
      append('bot', `Wonderful, ${draft.name}. Your requirement has been received by Neelabh Ji's team as ${data.lead?.id || 'a new lead'}. Our desk will reply on WhatsApp or email with a suitable slot. You can also continue on WhatsApp now.`);
    } catch (err) {
      setError(err.message || 'Unable to reach the server. You can continue on WhatsApp.');
      setHandoff({ leadId: 'manual', name: draft.name, phone: draft.phone, email: draft.email, manual: true });
    } finally {
      setSaving(false);
    }
  };

  const handleSend = async (rawText) => {
    const text = String(rawText || '').trim();
    if (!text || saving || thinking) return;
    append('user', text);
    setInput('');
    setError('');
    setThinking(true);

    const nextDraft = { ...draft };
    // Parse user input for structured data
    const emailMatch = text.match(/[^\s@]+@[^\s@]+/);
    if (emailMatch) nextDraft.email = emailMatch[0].toLowerCase();
    const phoneMatch = text.match(/(?:\+?\d[\d\s()-]{6,}\d)/);
    if (phoneMatch) nextDraft.phone = phoneMatch[0].replace(/[^\d+]/g, '');
    const dateMatch = text.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
    if (dateMatch) {
      let day = dateMatch[1], month = dateMatch[2], year = dateMatch[3];
      if (year.length === 2) year = Number(year) > 30 ? '19' + year : '20' + year;
      nextDraft.dob = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
    // If first message and no email/phone/date, treat as name
    if (messages.length === 0 && !emailMatch && !phoneMatch && !dateMatch) {
      nextDraft.name = text.slice(0, 80);
    }
    setDraft(nextDraft);
    const apiMessages = nextMessages.map((m) => ({ role: m.role === 'bot' ? 'assistant' : m.role, content: m.content }));

    try {
      const response = await fetch('/api/concierge', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: apiMessages }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Ananya is unavailable right now.');

      const reply = data.reply || 'I hear you. Could you share a little more?';
      append('bot', reply);

      if (data.extracted) {
        const e = data.extracted;
        setDraft((current) => {
          const next = {
            name: e.name || current.name,
            intent: e.intent || current.intent,
            intentLabel: e.intent ? (SERVICE_MAP[e.intent] || e.intent) : current.intentLabel,
            userType: e.userType || current.userType,
            dob: e.dob || current.dob,
            tob: e.tob || current.tob,
            pob: e.pob || current.pob,
            email: e.email || current.email,
            phone: e.phone || current.phone,
            query: e.query || current.query
          };
          return next;
        });
      }

      // Fallback: save lead if we have enough info
      if (!finished && nextDraft.name && (nextDraft.email || nextDraft.phone) && nextDraft.dob) {
        const transcript = [...messages, { role: 'user', content: text }].map((m) => `${m.role === 'user' ? 'Visitor' : 'Ananya'}: ${m.content}`).join('\n\n') + `\n\nAnanya: ${reply}`;
        await saveLead(transcript);
      } else if (data.extracted?.complete && !finished) {
        const transcript = [...messages, { role: 'user', content: text }].map((m) => `${m.role === 'user' ? 'Visitor' : 'Ananya'}: ${m.content}`).join('\n\n') + `\n\nAnanya: ${reply}`;
        await saveLead(transcript);
      }
    } catch (err) {
      setError(err.message || 'Ananya is unavailable. Please try again or message on WhatsApp.');
    } finally {
      setThinking(false);
    }
  };

  return (
    <>
      <button type="button" className="concierge-fab" onClick={openWidget} aria-label={open ? 'Close 24/7 AI concierge' : 'Open 24/7 AI concierge Ananya Sharma'}>
        <span className="concierge-avatar-sm"><Image src={avatar} alt="" width={68} height={68} unoptimized /></span>
        <span><span className="concierge-fab-title">Live Astrologer · Online</span><span className="concierge-fab-sub">Ananya Sharma · Vedic Astrologer</span></span>
        <span className="online-dot" aria-hidden="true" />
      </button>

      <section className={`concierge-panel ${open ? 'is-open' : ''}`} aria-label="Ananya Sharma 24/7 AI concierge">
        <div className="concierge-head">
          <div className="concierge-person">
            <span className="concierge-avatar-sm"><Image src={avatar} alt="Ananya Sharma" width={68} height={68} unoptimized /></span>
            <span><strong>Ananya Sharma</strong><span>Personal Jyotish Concierge · Online 24/7</span></span>
          </div>
          <button type="button" className="concierge-close" onClick={clearChat} aria-label="Delete all chat" title="Delete all chat" style={{ marginRight: '0.4rem' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
          </button>
          <button type="button" className="concierge-close" onClick={() => setOpen(false)} aria-label="Close concierge"><X size={18} /></button>
        </div>

        <div className="concierge-messages" ref={bodyRef} role="log" aria-live="polite">
          {messages.length === 0 && !open && (
            <div className="concierge-empty"><Sparkles size={22} /><p>Ask Ananya about a reading, a date, or your karmic timeline.</p></div>
          )}
          {messages.map((message, index) => (
            <div key={`${message.role}-${index}`} className={`msg-row ${message.role}`}>
              {message.role === 'bot' && (<span className="concierge-avatar-sm"><Image src={avatar} alt="" width={68} height={68} unoptimized /></span>)}
              <div className="msg-bubble-wrap">
                <div className={`msg-bubble ${message.role}`}>{message.content}</div>
                <div className="msg-time">{message.role === 'user' ? 'You' : 'Ananya'}</div>
              </div>
            </div>
          ))}
          {thinking && (
            <div className="msg-row bot">
              <span className="concierge-avatar-sm"><Image src={avatar} alt="" width={68} height={68} unoptimized /></span>
              <div className="msg-bubble-wrap"><div className="msg-bubble bot"><span className="spinner" aria-hidden="true" /></div></div>
            </div>
          )}
          {messages.length === 1 && !finished && (
            <div className="quick-replies">
              {QUICK_REPLIES.map((reply) => (<button key={reply} type="button" onClick={() => handleSend(reply)}>{reply}</button>))}
            </div>
          )}
          {error && (<div className="alert alert-error">{error} <a href={whatsappUrl('Hello Ananya, I have a consultation enquiry.')} target="_blank" rel="noreferrer">Continue on WhatsApp</a></div>)}
          {finished && handoff && (
            <div className="handoff-card">
              <CheckCircle2 size={20} />
              <div><strong>{handoff.manual ? 'Your enquiry is ready to hand off' : `Lead ${handoff.leadId} saved`}</strong><span>{handoff.manual ? 'The server is not configured yet. Send the details on WhatsApp and Neelabh Ji’s team will pick it up.' : 'The team will reply with a slot and payment link.'}</span></div>
              <a className="btn btn-gold btn-sm" href={whatsappUrl(`Hello Neelabh Ji's team, I have a consultation enquiry. Name: ${draft.name}. Intent: ${draft.intentLabel}. Birth: ${draft.dob} ${draft.tob || ''} ${draft.pob}. Email: ${draft.email}. Phone: ${draft.phone || 'not provided'}.`)} target="_blank" rel="noreferrer"><Phone size={16} /> WhatsApp handoff</a>
            </div>
          )}
        </div>

        <div className="concierge-foot">
          {finished ? (
            <button type="button" className="btn btn-secondary btn-block" onClick={() => { setMessages([]); setDraft({ name: '', intent: null, intentLabel: '', userType: 'Individual', dob: '', tob: '', pob: '', email: '', phone: '', query: '' }); setFinished(false); setHandoff(null); startGreeting(); }}>Start a new conversation</button>
          ) : (
            <>
              <input ref={inputRef} type="text" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') handleSend(input); }} placeholder="Share your question or birth details..." aria-label="Message Ananya" />
              <button type="button" className="btn btn-primary" onClick={() => handleSend(input)} aria-label="Send message" disabled={saving || thinking}>{saving || thinking ? <span className="spinner" aria-hidden="true" /> : <Send size={18} />}</button>
            </>
          )}
        </div>
        <div className="concierge-trust"><ShieldCheck size={14} /> Your details go directly to the Karmic Ascension CRM. <a href="/contact#privacy">Privacy</a></div>
      </section>
    </>
  );
}
