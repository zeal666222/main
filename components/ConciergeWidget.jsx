'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarDays, CheckCircle2, Globe2, MessageCircle, Phone, Send, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useSiteData } from '@/lib/site-data';
import { whatsappUrl } from '@/lib/utils';

const INTENT_MAP = [
  {
    keys: ['business', 'founder', 'startup', 'start-up', 'company', 'entrepreneur', 'cxo', 'ceo'],
    intent: 'business_astrology',
    label: 'Business & Founder Astrology',
    service: 'Business & Founder Astrology',
    userType: 'Business Founder'
  },
  {
    keys: ['marriage', 'marry', 'kundli', 'partner', 'relationship', 'match', 'husband', 'wife', 'couple'],
    intent: 'marriage',
    label: 'Marriage & Kundli Matching',
    service: 'Marriage & Kundli Matching',
    userType: 'Family'
  },
  {
    keys: ['numero', 'numerology', 'lo shu', 'loshu', 'mulank', 'bhagyank', 'name reading'],
    intent: 'numerology',
    label: 'Personal Numerology',
    service: 'Personal Name & Lo Shu Numerology',
    userType: 'Individual'
  },
  {
    keys: ['muhurat', 'auspicious', 'date check', 'shubh', 'timing', 'election'],
    intent: 'muhurat',
    label: 'Muhurat & Auspicious Timing',
    service: 'Vastu & Muhurat Alignment',
    userType: 'Individual'
  },
  {
    keys: ['vastu', 'home', 'office', 'space', 'directional', 'flat', 'flat ', 'positivity'],
    intent: 'vastu',
    label: 'Vastu & Spatial Energy',
    service: 'Vastu & Muhurat Alignment',
    userType: 'Individual'
  },
  {
    keys: ['rectif', 'birth time', 'btR', 'prashna', 'horary'],
    intent: 'btr',
    label: 'Birth Time Rectification & Prashna',
    service: 'Birth Time Rectification (BTR)',
    userType: 'Individual'
  },
  {
    keys: ['career', 'job', 'business decision', 'wealth', 'profession', 'promotion', 'government job'],
    intent: 'career',
    label: 'Career & Wealth Timing',
    service: 'Career & Wealth Timing',
    userType: 'Individual'
  },
  {
    keys: ['karma', 'past life', 'pending', 'repeating', 'blockage', 'rahu', 'ketu', 'soul'],
    intent: 'pending_karma',
    label: 'Past Life & Pending Karma',
    service: 'Past Life & Pending Karma Reading',
    userType: 'Individual'
  }
];

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

function parseDate(text) {
  if (!text) return null;
  let match = text.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[1]}-${match[2]}-${match[3]}`;

  match = text.match(/(\d{1,2})\s*(?:st|nd|rd|th)?\s*[\/\-]\s*(\d{1,2})\s*[\/\-]\s*(\d{2,4})/);
  if (match) {
    let day = Number(match[1]);
    let month = Number(match[2]);
    let year = Number(match[3]);
    if (year < 100) year += year > 30 ? 1900 : 2000;
    if (day > 31 || month > 12) return null;
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  match = text.match(/(\d{1,2})(?:st|nd|rd|th)?\s+(january|february|march|april|may|june|july|august|september|october|november|december)[,\s]+(\d{4})/i);
  if (match) {
    const month = MONTHS.indexOf(match[2].toLowerCase()) + 1;
    return `${match[3]}-${String(month).padStart(2, '0')}-${String(Number(match[1])).padStart(2, '0')}`;
  }
  return null;
}

function parseTime(text) {
  if (!text) return null;
  let match = text.match(/(\d{1,2}):(\d{2})\s*(am|pm)?/i);
  if (match) {
    let hour = Number(match[1]);
    const minute = Number(match[2]);
    const suffix = (match[3] || '').toLowerCase();
    if (suffix === 'pm' && hour !== 12) hour += 12;
    if (suffix === 'am' && hour === 12) hour = 0;
    if (hour > 23 || minute > 59) return null;
    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }
  match = text.match(/\b(\d{1,2})\s*(am|pm)\b/i);
  if (match) {
    let hour = Number(match[1]);
    const suffix = match[2].toLowerCase();
    if (suffix === 'pm' && hour !== 12) hour += 12;
    if (suffix === 'am' && hour === 12) hour = 0;
    return `${String(hour).padStart(2, '0')}:00`;
  }
  return null;
}

function parseEmail(text) {
  const match = String(text || '').match(/[^\s@]+@[^\s@]+\.[^\s@]+/);
  return match ? match[0].toLowerCase() : null;
}

function parsePhone(text) {
  const match = String(text || '').match(phoneRegex(text));
  return match ? match[0].replace(/[^\d+]/g, '') : null;
}

function phoneRegex(text) {
  return /(?:\+?\d[\d\s()-]{6,}\d)/g;
}

function detectIntent(text) {
  const lower = String(text || '').toLowerCase();
  for (const entry of INTENT_MAP) {
    if (entry.keys.some((key) => lower.includes(key))) return entry;
  }
  return null;
}

function detectUserType(text, fallback = 'Individual') {
  const lower = String(text || '').toLowerCase();
  if (['business', 'founder', 'startup', 'company', 'entrepreneur', 'ceo', 'cxo'].some((key) => lower.includes(key))) {
    return 'Business Founder';
  }
  if (['family', 'marriage', 'husband', 'wife', 'couple', 'daughter', 'son', 'parents'].some((key) => lower.includes(key))) {
    return 'Family';
  }
  return fallback;
}

function serviceForIntent(intent) {
  switch (intent) {
    case 'business_astrology':
      return 'Business & Founder Astrology';
    case 'marriage':
      return 'Marriage & Kundli Matching';
    case 'numerology':
      return 'Personal Name & Lo Shu Numerology';
    case 'muhurat':
    case 'vastu':
      return 'Vastu & Muhurat Alignment';
    case 'btr':
      return 'Birth Time Rectification (BTR)';
    case 'career':
      return 'Career & Wealth Timing';
    case 'pending_karma':
      return 'Past Life & Pending Karma Reading';
    default:
      return 'Full Consultation (Holistic)';
  }
}

function missingField(draft) {
  if (!draft.name) return 'name';
  if (!draft.intent) return 'intent';
  if (!draft.dob) return 'dob';
  if (!draft.tob || !draft.pob) return 'birth-details';
  if (!draft.email) return 'email';
  return null;
}

function summaryText(draft) {
  return [
    `Name: ${draft.name || 'Not provided'}`,
    `Intent: ${draft.intentLabel || 'General consultation'}`,
    `Birth: ${draft.dob || 'Not provided'}${draft.tob ? ` at ${draft.tob}` : ''}${draft.pob ? `, ${draft.pob}` : ''}`,
    `Contact: ${draft.email || 'Not provided'}${draft.phone ? ` / ${draft.phone}` : ''}`
  ].join('\n');
}

export default function ConciergeWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState({
    name: '',
    intent: null,
    intentLabel: '',
    userType: 'Individual',
    dob: '',
    tob: '',
    pob: '',
    email: '',
    phone: '',
    query: ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [finished, setFinished] = useState(false);
  const [handoff, setHandoff] = useState(null);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const { content } = useSiteData();

  const avatar = content.concierge_avatar_url || '/images/ananya.svg';

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 250);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, open]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const append = (role, content) => {
    setMessages((current) => [...current, { role, content }]);
  };

  const startGreeting = () => {
    append(
      'bot',
      "Namaste! I am Ananya Sharma, Senior Consultation Concierge for Karmic Ascension - Vedic Astrology, led by Neelabh Shivam Ji. I can help you choose a reading and capture your requirements for Neelabh Ji's team. May I have your full name?"
    );
  };

  const openWidget = () => {
    setOpen(true);
    if (messages.length === 0) {
      setTimeout(startGreeting, 120);
    }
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
      service_name: draft.intentLabel ? serviceForIntent(draft.intent) : 'Full Consultation (Holistic)',
      service_category:
        draft.intent === 'business_astrology' || draft.intent === 'vastu' || draft.intent === 'muhurat'
          ? 'business'
          : 'individual',
      user_query: draft.query || draft.intentLabel || 'Consultation enquiry',
      chat_transcript: transcript,
      lead_source: 'ai_concierge'
    };

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Unable to save your enquiry');
      setHandoff({
        leadId: data.lead?.id || 'received',
        name: draft.name,
        phone: draft.phone,
        email: draft.email
      });
      setFinished(true);
      append(
        'bot',
        `Wonderful, ${draft.name}. Your requirement has been received in Neelabh Ji's CRM as ${data.lead?.id || 'a new lead'}. Our desk will reply on WhatsApp/email with an IST or NRI slot. You can also continue on WhatsApp now.`
      );
    } catch (err) {
      setError(err.message || 'Unable to reach the server. You can continue on WhatsApp.');
      setHandoff({
        leadId: 'manual',
        name: draft.name,
        phone: draft.phone,
        email: draft.email,
        manual: true
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSend = async (rawText) => {
    const text = String(rawText || '').trim();
    if (!text || saving) return;
    append('user', text);
    setInput('');
    setError('');

    if (finished) {
      if (/new (chat|conversation)|start over/i.test(text)) {
        setMessages([]);
        setStep(0);
        setDraft({ name: '', intent: null, intentLabel: '', userType: 'Individual', dob: '', tob: '', pob: '', email: '', phone: '', query: '' });
        setFinished(false);
        setHandoff(null);
        startGreeting();
      }
      return;
    }

    const nextDraft = { ...draft };

    if (step === 0) {
      if (parseEmail(text) || parsePhone(text)) {
        append('bot', 'Thank you - but first, may I have your full name so I can identify your file?');
        return;
      }
      nextDraft.name = text.slice(0, 80);
      setDraft(nextDraft);
      setStep(1);
      append('bot', `Thank you, ${nextDraft.name}. What would you like clarity on: pending karma / past life, full consultation, business & founder astrology, marriage & kundli, career & wealth, personal or business numerology, muhurat, or Vastu?`);
      return;
    }

    if (step === 1) {
      const detected = detectIntent(text);
      if (detected) {
        nextDraft.intent = detected.intent;
        nextDraft.intentLabel = detected.label;
        nextDraft.userType = detectUserType(text, detected.userType);
        nextDraft.query = text;
      } else {
        nextDraft.query = text;
      }
      setDraft(nextDraft);
      setStep(2);
      append('bot', `Noted - ${nextDraft.intentLabel || 'your enquiry'}. Please share your date of birth (DD-MM-YYYY), time of birth (if known) and place of birth.`);
      return;
    }

    if (step === 2) {
      const date = parseDate(text);
      const time = parseTime(text);
      if (date) nextDraft.dob = date;
      if (time) nextDraft.tob = time;
      const place = text
        .replace(/\d{1,2}\s*(?:st|nd|rd|th)?\s*[\/\-]\s*\d{1,2}\s*[\/\-]\s*\d{2,4}/gi, '')
        .replace(/\d{1,2}:\d{2}\s*(?:am|pm)?/gi, '')
        .replace(/\b(?:am|pm)\b/gi, '')
        .replace(INTENT_MAP.map((entry) => entry.keys).flat().join('|'), '')
        .trim();
      if (place && place.length > 3 && !parseEmail(place) && !parsePhone(place)) nextDraft.pob = place.slice(0, 140);
      setDraft(nextDraft);

      if (!nextDraft.dob) {
        append('bot', 'I could not read that date. Please share your date of birth in DD-MM-YYYY format (for example, 18-05-1991).');
        return;
      }
      if (!nextDraft.tob || !nextDraft.pob) {
        append('bot', 'Thank you. What time (if known) and place of birth should I use? If the exact time is uncertain, you can choose Birth Time Rectification later.');
        return;
      }
      setStep(3);
      append('bot', 'Thank you. Please share your email address and WhatsApp/phone number so I can register your file with Neelabh Ji’s team.');
      return;
    }

    if (step === 3) {
      const email = parseEmail(text);
      const phone = parsePhone(text);
      if (email) nextDraft.email = email;
      if (phone) nextDraft.phone = phone;
      setDraft(nextDraft);

      if (!nextDraft.email) {
        append('bot', 'I need an email address for the confirmation. Please share it (and your WhatsApp number if you would like a quick reply).');
        return;
      }
      setStep(4);
      append('bot', `Here is a short summary:\n\n${summaryText(nextDraft)}\n\nReply Yes to send this to Neelabh Ji’s team, or tell me what to correct.`);
      return;
    }

    if (step === 4) {
      if (/yes|confirm|send|save|correct/i.test(text)) {
        if (/correct|change|update|fix/i.test(text)) {
          append('bot', 'Which detail would you like to correct? Reply with the field and new value - name, intent, birth date/time/place, email or phone.');
          setStep(5);
          return;
        }
        const transcript = [...messages, { role: 'user', content: text }].map((m) => `${m.role === 'user' ? 'Visitor' : 'Ananya'}: ${m.content}`).join('\n\n');
        await saveLead(transcript);
        return;
      }
      append('bot', 'Please reply Yes to send the summary to Neelabh Ji’s team, or tell me what to correct.');
      return;
    }

    if (step === 5) {
      const lower = text.toLowerCase();
      if (lower.includes('name')) nextDraft.name = text.replace(/^name\s*[:,-]?\s*/i, '').trim().slice(0, 80);
      if (lower.includes('intent') || lower.includes('service')) {
        const detected = detectIntent(text);
        if (detected) {
          nextDraft.intent = detected.intent;
          nextDraft.intentLabel = detected.label;
          nextDraft.userType = detectUserType(text, detected.userType);
        }
      }
      if (lower.includes('date') || lower.includes('dob')) {
        const date = parseDate(text);
        if (date) nextDraft.dob = date;
      }
      if (lower.includes('time')) {
        const time = parseTime(text);
        if (time) nextDraft.tob = time;
      }
      if (lower.includes('place') || lower.includes('city') || lower.includes('birth')) {
        const place = text.replace(/^place\s*[:,-]?\s*/i, '').trim().slice(0, 140);
        if (place.length > 3) nextDraft.pob = place;
      }
      if (lower.includes('email')) {
        const email = parseEmail(text);
        if (email) nextDraft.email = email;
      }
      if (lower.includes('phone') || lower.includes('whatsapp')) {
        const phone = parsePhone(text);
        if (phone) nextDraft.phone = phone;
      }
      setDraft(nextDraft);
      setStep(4);
      append('bot', `Updated summary:\n\n${summaryText(nextDraft)}\n\nReply Yes to send this to Neelabh Ji’s team.`);
      return;
    }
  };

  const quickReplies = [
    'Pending Karma',
    'Business & Founder',
    'Marriage & Kundli',
    'Numerology',
    'Muhurat'
  ];

  return (
    <>
      <button
        type="button"
        className="concierge-fab"
        onClick={openWidget}
        aria-label={open ? 'Close 24/7 AI concierge' : 'Open 24/7 AI concierge Ananya Sharma'}
      >
        <span className="concierge-avatar-sm">
          <Image src={avatar} alt="" width={68} height={68} unoptimized />
        </span>
        <span>
          <span className="concierge-fab-title">24/7 Jyotish Concierge</span>
          <span className="concierge-fab-sub">Ananya Sharma · Online</span>
        </span>
        <span className="online-dot" aria-hidden="true" />
      </button>

      <section className={`concierge-panel ${open ? 'is-open' : ''}`} aria-label="Ananya Sharma 24/7 AI concierge">
        <div className="concierge-head">
          <div className="concierge-person">
            <span className="concierge-avatar-sm">
              <Image src={avatar} alt="Ananya Sharma" width={68} height={68} unoptimized />
            </span>
            <span>
              <strong>Ananya Sharma</strong>
              <span>Senior Jyotish Concierge · Online 24/7</span>
            </span>
          </div>
          <button type="button" className="concierge-close" onClick={() => setOpen(false)} aria-label="Close concierge">
            <X size={18} />
          </button>
        </div>

        <div className="concierge-messages" ref={bodyRef} role="log" aria-live="polite">
          {messages.length === 0 && !open && (
            <div className="concierge-empty">
              <Sparkles size={22} />
              <p>Ask Ananya about a reading, a date, or your karmic timeline.</p>
            </div>
          )}
          {messages.map((message, index) => (
            <div key={`${message.role}-${index}`} className={`msg-row ${message.role}`}>
              {message.role === 'bot' && (
                <span className="concierge-avatar-sm">
                  <Image src={avatar} alt="" width={68} height={68} unoptimized />
                </span>
              )}
              <div className="msg-bubble-wrap">
                <div className={`msg-bubble ${message.role}`}>{message.content}</div>
                <div className="msg-time">{message.role === 'user' ? 'You' : 'Ananya'}</div>
              </div>
            </div>
          ))}

          {step === 1 && !finished && (
            <div className="quick-replies">
              {quickReplies.map((reply) => (
                <button key={reply} type="button" onClick={() => handleSend(reply)}>
                  {reply}
                </button>
              ))}
            </div>
          )}

          {error && (
            <div className="alert alert-error">
              {error}{' '}
              <a href={whatsappUrl('Hello Ananya, I have a consultation enquiry.')} target="_blank" rel="noreferrer">
                Continue on WhatsApp
              </a>
            </div>
          )}

          {finished && handoff && (
            <div className="handoff-card">
              <CheckCircle2 size={20} />
              <div>
                <strong>{handoff.manual ? 'Your enquiry is ready to hand off' : `Lead ${handoff.leadId} saved`}</strong>
                <span>{handoff.manual ? 'The server is not configured yet. Send the details on WhatsApp and Neelabh Ji’s team will pick it up.' : 'The team will reply with a slot and payment link.'}</span>
              </div>
              <a
                className="btn btn-gold btn-sm"
                href={whatsappUrl(`Hello Neelabh Ji's team, I have a consultation enquiry. Name: ${draft.name}. Intent: ${draft.intentLabel}. Birth: ${draft.dob} ${draft.tob || ''} ${draft.pob}. Email: ${draft.email}. Phone: ${draft.phone || 'not provided'}.`)}
                target="_blank"
                rel="noreferrer"
              >
                <Phone size={16} /> WhatsApp handoff
              </a>
            </div>
          )}
        </div>

        <div className="concierge-foot">
          {finished ? (
            <button type="button" className="btn btn-secondary btn-block" onClick={() => {
              setMessages([]);
              setStep(0);
              setDraft({ name: '', intent: null, intentLabel: '', userType: 'Individual', dob: '', tob: '', pob: '', email: '', phone: '', query: '' });
              setFinished(false);
              setHandoff(null);
              startGreeting();
            }}>
              Start a new conversation
            </button>
          ) : (
            <>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') handleSend(input);
                }}
                placeholder="Share your question or birth details..."
                aria-label="Message Ananya"
              />
              <button type="button" className="btn btn-primary" onClick={() => handleSend(input)} aria-label="Send message" disabled={saving}>
                {saving ? <span className="spinner" aria-hidden="true" /> : <Send size={18} />}
              </button>
            </>
          )}
        </div>
        <div className="concierge-trust">
          <ShieldCheck size={14} /> Your details go directly to the Karmic Ascension CRM.{' '}
          <a href="/contact#privacy">Privacy</a>
        </div>
      </section>
    </>
  );
}