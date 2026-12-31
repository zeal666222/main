'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, MessageCircle, Phone, Send, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useSiteData } from '@/lib/site-data';
import { trackActivity } from '@/lib/activity';
import { whatsappUrl } from '@/lib/utils';

const SERVICE_MAP = {
  business_astrology: 'Business & Founder Astrology',
  business_numerology: 'Business Numerology',
  marriage: 'Marriage & Kundli Matching',
  numerology: 'Personal Numerology',
  muhurat: 'Muhurat & Auspicious Timing',
  vastu: 'Vastu & Spatial Energy',
  btr: 'Birth Time Rectification (BTR)',
  career: 'Career & Wealth Timing',
  pending_karma: 'Past Life & Pending Karma Reading',
  full_consultation: 'Full Consultation (Holistic)'
};

const QUICK_REPLIES = ['Pending Karma', 'Business & Founder', 'Marriage & Kundli', 'Numerology', 'Muhurat'];
const EMPTY_DRAFT = { name: '', intent: null, intentLabel: '', userType: 'Individual', dob: '', tob: '', pob: '', email: '', phone: '', query: '' };
const GREETING = "Namaste. I'm Ananya, Astro Neelabh Shivam Ji's personal concierge. I'm right here with you. May I have your full name, and tell me gently what you are seeking clarity on?";

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function parseUserDetails(text, current, isFirstUserTurn) {
  const next = { ...current };
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  if (email) next.email = email[0].toLowerCase();
  const phone = text.match(/(?:\+?\d[\d\s()-]{7,}\d)/);
  if (phone) next.phone = phone[0].replace(/[^\d+]/g, '');
  const date = text.match(/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/);
  if (date) {
    let [day, month, year] = [date[1], date[2], date[3]];
    if (year.length === 2) year = Number(year) > 30 ? `19${year}` : `20${year}`;
    if (+month >= 1 && +month <= 12 && +day >= 1 && +day <= 31) {
      next.dob = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
  }
  const tob = text.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/);
  if (tob) next.tob = `${tob[1].padStart(2, '0')}:${tob[2]}`;
  if (isFirstUserTurn && !email && !phone && !date) next.name = text.slice(0, 80);
  return next;
}

export default function ConciergeWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [error, setError] = useState('');
  const [thinking, setThinking] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [handoff, setHandoff] = useState(null);
  const [persona, setPersona] = useState('ananya');
  const [conversationId, setConversationId] = useState('');
  const [clientId, setClientId] = useState('');
  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const { content } = useSiteData();
  const avatar = content.concierge_avatar_url || '/images/ananya.png';

  const messagesRef = useRef(messages);
  const draftRef = useRef(draft);
  const convRef = useRef(conversationId);
  const clientRef = useRef(clientId);
  const finishedRef = useRef(finished);
  const personaRef = useRef(persona);
  const queueRef = useRef([]);
  const busyRef = useRef(false);
  const handoffRef = useRef(handoff);

  useEffect(() => { messagesRef.current = messages; }, [messages]);
  useEffect(() => { draftRef.current = draft; }, [draft]);
  useEffect(() => { convRef.current = conversationId; }, [conversationId]);
  useEffect(() => { clientRef.current = clientId; }, [clientId]);
  useEffect(() => { finishedRef.current = finished; }, [finished]);
  useEffect(() => { handoffRef.current = handoff; }, [handoff]);

  useEffect(() => {
    const read = (key, fallback) => {
      try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
      } catch { return fallback; }
    };
    const storedMessages = read('ka_concierge_msgs', []);
    if (Array.isArray(storedMessages) && storedMessages.length) setMessages(storedMessages);
    const storedDraft = read('ka_concierge_draft', null);
    if (storedDraft && typeof storedDraft === 'object') setDraft({ ...EMPTY_DRAFT, ...storedDraft });
    setFinished(Boolean(read('ka_concierge_finished', false)));
    setHandoff(read('ka_concierge_handoff', null));
    const storedConv = read('ka_concierge_conv', '');
    let conv = typeof storedConv === 'string' && storedConv ? storedConv : makeId();
    let client = read('ka_concierge_client', '');
    if (typeof client !== 'string' || !client) client = makeId();
    setConversationId(conv);
    setClientId(client);
    convRef.current = conv;
    clientRef.current = client;
  }, []);

  useEffect(() => {
    if (!conversationId || !clientId) return;
    try {
      localStorage.setItem('ka_concierge_msgs', JSON.stringify(messages));
      localStorage.setItem('ka_concierge_draft', JSON.stringify(draft));
      localStorage.setItem('ka_concierge_conv', JSON.stringify(conversationId));
      localStorage.setItem('ka_concierge_client', JSON.stringify(clientId));
      localStorage.setItem('ka_concierge_finished', JSON.stringify(finished));
      localStorage.setItem('ka_concierge_handoff', JSON.stringify(handoff));
    } catch {}
  }, [messages, draft, finished, handoff, conversationId, clientId]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 250);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, open, thinking, pendingCount]);

  const append = (role, text, uid) => {
    const entry = { role, content: text, ts: Date.now(), ...(uid ? { uid } : {}) };
    messagesRef.current = [...messagesRef.current, entry];
    setMessages(messagesRef.current);
  };

  const startGreeting = () => append('bot', GREETING);

  const clearChat = () => {
    trackActivity('concierge_clear', { turns: messagesRef.current.length });
    queueRef.current = [];
    setPendingCount(0);
    messagesRef.current = [];
    setMessages([]);
    setDraft(EMPTY_DRAFT);
    setFinished(false);
    setHandoff(null);
    setError('');
    const nextConv = makeId();
    setConversationId(nextConv);
    convRef.current = nextConv;
    setTimeout(startGreeting, 120);
  };

  const openWidget = () => {
    setOpen(true);
    trackActivity('concierge_open', { returning: messagesRef.current.length > 0 });
    if (messagesRef.current.length === 0) setTimeout(startGreeting, 120);
  };

  // Sequential drain of back-to-back user messages. Each request carries the exact
  // slice of conversation up to its own user turn, so replies stay in order and context-aware.
  const drainQueue = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setThinking(true);
    setError('');

    try {
      while (queueRef.current.length > 0 && !finishedRef.current) {
        const item = queueRef.current.shift();
        setPendingCount(queueRef.current.length);
        const history = messagesRef.current;
        const upTo = history.findIndex((m) => m.uid === item.uid);
        const end = upTo >= 0 ? upTo : history.length - 1;
        const apiMessages = history.slice(Math.max(0, end - 13), end + 1).map((m) => ({
          role: m.role === 'bot' ? 'assistant' : m.role,
          content: m.content
        }));

        try {
          const response = await fetch('/api/concierge', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              messages: apiMessages,
              clientId: clientRef.current,
              conversationId: convRef.current,
              messageId: item.uid,
              draft: draftRef.current,
              persona: personaRef.current
            }),
            signal: AbortSignal.timeout(28000)
          });
          const data = await response.json().catch(() => ({}));
          if (!response.ok) {
            if (response.status === 429) {
              setError(data.error || 'Thoda sa pause lekar dobara bhejein. You can also continue on WhatsApp.');
              queueRef.current = [];
              setPendingCount(0);
              break;
            }
            throw new Error(data.error || 'Ananya is unavailable right now.');
          }

          append('bot', data.reply || 'I hear you. Could you share a little more?');
          if (data.context || data.extracted) {
            const ctx = { ...draftRef.current, ...(data.extracted || {}), ...(data.context || {}) };
            const merged = {
              name: ctx.name || '',
              intent: ctx.intent || null,
              intentLabel: ctx.intent ? (SERVICE_MAP[ctx.intent] || ctx.intent) : '',
              userType: ctx.userType || 'Individual',
              dob: ctx.dob || '',
              tob: ctx.tob || '',
              pob: ctx.pob || '',
              email: ctx.email || '',
              phone: ctx.phone || '',
              query: ctx.query || ''
            };
            draftRef.current = merged;
            setDraft(merged);
          }

          if (data.lead?.id) {
            const leadInfo = { leadId: data.lead.id, name: draftRef.current.name, phone: draftRef.current.phone, email: draftRef.current.email };
            setHandoff(leadInfo);
            handoffRef.current = leadInfo;
            setFinished(true);
            finishedRef.current = true;
            queueRef.current = [];
            setPendingCount(0);
            trackActivity('concierge_handoff', { lead_id: data.lead.id, intent: draftRef.current.intent || 'other', turns: messagesRef.current.length });
            break;
          }
        } catch (err) {
          setError(err.message || 'Ananya is unavailable. Please try again or message on WhatsApp.');
          queueRef.current = [];
          setPendingCount(0);
          break;
        }
      }
    } finally {
      busyRef.current = false;
      setThinking(false);
      setPendingCount(queueRef.current.length);
    }
  };

  const handleSend = (rawText) => {
    const text = String(rawText || '').trim();
    if (!text || finishedRef.current) return;
    const uid = makeId();
    const firstTurn = !messagesRef.current.some((m) => m.role === 'user');
    const nextDraft = parseUserDetails(text, draftRef.current, firstTurn);
    setDraft(nextDraft);
    draftRef.current = nextDraft;

    append('user', text, uid);
    trackActivity('concierge_message', { turns: messagesRef.current.length + 1 });
    setInput('');
    setError('');
    queueRef.current.push({ uid, text });
    setPendingCount(queueRef.current.length);
    drainQueue();
  };

  const resetConversation = () => {
    queueRef.current = [];
    setPendingCount(0);
    messagesRef.current = [];
    setMessages([]);
    setDraft(EMPTY_DRAFT);
    setFinished(false);
    finishedRef.current = false;
    setHandoff(null);
    setError('');
    const nextConv = makeId();
    setConversationId(nextConv);
    convRef.current = nextConv;
    setTimeout(startGreeting, 120);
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
            <span>
              <strong>{persona === 'siddhi' ? 'Siddhi Sharma' : 'Ananya Sharma'}</strong>
              <span>{persona === 'siddhi' ? 'Research Concierge · Online 24/7' : 'Personal Jyotish Concierge · Online 24/7'}</span>
              <span style={{ display: 'flex', gap: '0.35rem', marginTop: '0.25rem' }}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setPersona('ananya'); personaRef.current = 'ananya'; }}>Ananya</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setPersona('siddhi'); personaRef.current = 'siddhi'; }}>Siddhi</button>
              </span>
            </span>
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
            <div key={message.uid || `${message.role}-${index}`} className={`msg-row ${message.role}`}>
              {message.role === 'bot' && (<span className="concierge-avatar-sm"><Image src={avatar} alt="" width={68} height={68} unoptimized /></span>)}
              <div className="msg-bubble-wrap">
                <div className={`msg-bubble ${message.role}`}>{message.content}</div>
                <div className="msg-time">{message.role === 'user' ? 'You' : 'Ananya'}</div>
              </div>
            </div>
          ))}
          {(thinking || pendingCount > 0) && (
            <div className="msg-row bot">
              <span className="concierge-avatar-sm"><Image src={avatar} alt="" width={68} height={68} unoptimized /></span>
              <div className="msg-bubble-wrap"><div className="msg-bubble bot"><span className="spinner" aria-hidden="true" /> {pendingCount > 1 ? <span className="tiny muted"> {pendingCount} queued</span> : null}</div></div>
            </div>
          )}
          {messages.length <= 1 && !finished && (
            <div className="quick-replies">
              {QUICK_REPLIES.map((reply) => (<button key={reply} type="button" onClick={() => handleSend(reply)}>{reply}</button>))}
            </div>
          )}
          {error && (<div className="alert alert-error">{error} <a href={whatsappUrl('Hello Ananya, I have a consultation enquiry.')} target="_blank" rel="noreferrer">Continue on WhatsApp</a></div>)}
          {finished && handoff && (
            <div className="handoff-card">
              <CheckCircle2 size={20} />
              <div><strong>Lead {handoff.leadId} saved to CRM</strong><span>Astro Neelabh Shivam Ji's team will reply with a slot and payment link.</span></div>
              <a className="btn btn-gold btn-sm" href={whatsappUrl(`Hello Astro Neelabh Shivam Ji's team, I have a consultation enquiry. Name: ${handoff.name}. Intent: ${draft.intentLabel}. Birth: ${draft.dob} ${draft.tob || ''} ${draft.pob}. Email: ${draft.email}. Phone: ${handoff.phone || 'not provided'}.`)} target="_blank" rel="noreferrer"><Phone size={16} /> WhatsApp handoff</a>
            </div>
          )}
        </div>

        <div className="concierge-foot">
          {finished ? (
            <button type="button" className="btn btn-secondary btn-block" onClick={resetConversation}>Start a new conversation</button>
          ) : (
            <>
              <input ref={inputRef} type="text" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') handleSend(input); }} placeholder="Share your question or birth details..." aria-label="Message Ananya" />
              <button type="button" className="btn btn-primary" onClick={() => handleSend(input)} aria-label="Send message" disabled={!input.trim()}>{thinking ? <MessageCircle size={18} /> : <Send size={18} />}</button>
            </>
          )}
        </div>
        <div className="concierge-trust"><ShieldCheck size={14} /> Your details go directly to the Karmic Ascension CRM. <a href="/contact#privacy">Privacy</a></div>
      </section>
    </>
  );
}
