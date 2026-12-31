const DAY_MS = 24 * 60 * 60 * 1000;
const SESSION_GAP_MS = 30 * 60 * 1000;

const STATUS_ORDER = ['new', 'contacted', 'scheduled', 'paid', 'closed'];
const SOURCE_LABELS = {
  form: 'Booking Form',
  ai_concierge: 'Ananya Concierge',
  numerology_tool: 'Numerology Tool'
};
const ACTION_LABELS = {
  page_view: 'Page Views',
  concierge_open: 'Ananya Opened',
  concierge_message: 'Ananya Messages',
  concierge_handoff: 'Ananya Handoffs',
  concierge_clear: 'Chat Cleared',
  lead_create: 'Lead Created',
  daily_horoscope: 'Horoscope Check'
};
const PAGE_LABELS = {
  '/': 'Home',
  '/about': 'About Astro Neelabh Shivam Ji',
  '/book-consultation': 'Book Consultation',
  '/packages-pricing': 'Packages & Pricing',
  '/reviews': 'Client Reviews',
  '/tools-numerology': 'Lo Shu Tool',
  '/tools-horoscope': 'Daily Horoscope',
  '/research': 'Research',
  '/gallery': 'Gallery',
  '/contact': 'Contact',
  '/dashboard': 'Client Portal',
  '/login': 'Sign In'
};

function time(value) {
  const parsed = Date.parse(value || '');
  return Number.isFinite(parsed) ? parsed : 0;
}

function dayKey(ts) {
  return new Date(ts).toISOString().slice(0, 10);
}

function metaOf(item) {
  return item?.metadata && typeof item.metadata === 'object' ? item.metadata : {};
}

function identityOf(item) {
  const meta = metaOf(item);
  return meta.visitor_id || item?.user_id || item?.user_email || null;
}

function dayLabel(key) {
  const date = new Date(`${key}T00:00:00Z`);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' });
}

function pctChange(current, previous) {
  if (!previous) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

function countBy(rows, pick) {
  const counts = new Map();
  rows.forEach((row) => {
    const key = pick(row);
    if (!key) return;
    counts.set(key, (counts.get(key) || 0) + 1);
  });
  return [...counts.entries()]
    .map(([key, value]) => ({ key, label: SOURCE_LABELS[key] || ACTION_LABELS[key] || key, value }))
    .sort((a, b) => b.value - a.value);
}

function buildSessions(events) {
  const ordered = [...events].sort((a, b) => time(a.created_at) - time(b.created_at));
  const active = new Map();
  const sessions = [];

  ordered.forEach((event) => {
    const ts = time(event.created_at);
    if (!ts) return;
    const identity = identityOf(event) || `anon:${dayKey(ts)}`;
    const current = active.get(identity);

    if (!current || ts - current.last > SESSION_GAP_MS) {
      const session = {
        key: `${identity}:${ts}`,
        identity,
        start: ts,
        last: ts,
        events: 1,
        pageViews: 0,
        entryPath: metaOf(event).path || null
      };
      active.set(identity, session);
      sessions.push(session);
    } else {
      current.last = ts;
      current.events += 1;
    }

    if (event.action_type === 'page_view') {
      (active.get(identity)).pageViews += 1;
    }
  });

  return sessions;
}

// O(log n) session lookup per event instead of scanning all sessions (O(n²)).
function buildSessionLookup(sessions) {
  const byIdentity = new Map();
  sessions.forEach((session) => {
    const list = byIdentity.get(session.identity) || [];
    list.push(session);
    byIdentity.set(session.identity, list);
  });
  return (ts, identity) => {
    if (!identity) return null;
    const list = byIdentity.get(identity);
    if (!list?.length) return null;
    let low = 0;
    let high = list.length - 1;
    let found = null;
    while (low <= high) {
      const mid = (low + high) >> 1;
      if (list[mid].start <= ts) {
        found = list[mid];
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return found && ts <= found.last ? found.key : null;
  };
}

export function computeAnalytics({ leads = [], activities = [], services = [], range = 14, now = Date.now() } = {}) {
  const effectiveRange = range === 'all' ? 'all' : Number(range) || 14;
  const sortedActivities = [...activities].sort((a, b) => time(b.created_at) - time(a.created_at));
  const sessions = buildSessions(sortedActivities);

  let windowStart = 0;
  let windowEnd = now;
  let prevStart = 0;
  let prevEnd = 0;
  let chartDays = effectiveRange === 'all' ? 14 : effectiveRange;

  if (effectiveRange !== 'all') {
    const days = Number(effectiveRange);
    windowStart = now - days * DAY_MS;
    prevStart = windowStart - days * DAY_MS;
    prevEnd = windowStart;
  } else {
    const earliest = Math.min(
      now,
      ...leads.map((item) => time(item.created_at)).filter(Boolean),
      ...sortedActivities.map((item) => time(item.created_at)).filter(Boolean)
    );
    windowStart = earliest || now - 30 * DAY_MS;
    const spanDays = Math.ceil((now - windowStart) / DAY_MS);
    chartDays = Math.min(Math.max(spanDays, 7), 30);
  }

  const inWindow = (ts) => ts >= windowStart && ts <= windowEnd;
  const inPrevWindow = (ts) => ts >= prevStart && ts < prevEnd;

  const periodLeads = leads.filter((lead) => inWindow(time(lead.created_at)));
  const previousLeads = leads.filter((lead) => inPrevWindow(time(lead.created_at)));
  const periodActivities = sortedActivities.filter((item) => inWindow(time(item.created_at)));
  const previousActivities = sortedActivities.filter((item) => inPrevWindow(time(item.created_at)));

  const periodSessions = sessions.filter((session) => inWindow(session.start));
  const previousSessions = sessions.filter((session) => inPrevWindow(session.start));
  const uniqueVisitors = new Set(periodActivities.map(identityOf).filter(Boolean)).size;
  const pageViews = periodActivities.filter((item) => item.action_type === 'page_view').length;
  const avgPagesPerSession = periodSessions.length
    ? (periodSessions.reduce((sum, session) => sum + session.pageViews, 0) / periodSessions.length).toFixed(1)
    : '0.0';
  const avgSessionMinutes = periodSessions.length
    ? Math.round(periodSessions.reduce((sum, session) => sum + (session.last - session.start), 0) / periodSessions.length / 60000)
    : 0;

  const priceByService = new Map(
    services.map((service) => [String(service.title || '').trim().toLowerCase(), Number(service.price_inr) || 0])
  );
  const bookedRevenue = leads
    .filter((lead) => ['paid', 'closed'].includes(lead.status))
    .reduce((sum, lead) => sum + (priceByService.get(String(lead.service_name || '').trim().toLowerCase()) || 0), 0);

  const statusCounts = STATUS_ORDER.map((status) => ({
    key: status,
    label: status.charAt(0).toUpperCase() + status.slice(1),
    value: periodLeads.filter((lead) => lead.status === status).length
  }));
  const qualified = periodLeads.filter((lead) => ['scheduled', 'paid', 'closed'].includes(lead.status)).length;
  const conversionRate = periodSessions.length ? Math.min(100, Math.round((periodLeads.length / periodSessions.length) * 100)) : 0;

  const sourceCounts = countBy(periodLeads, (lead) => lead.lead_source);
  const serviceCounts = countBy(periodLeads, (lead) => lead.service_name).slice(0, 6);
  const pageCounts = countBy(
    periodActivities.filter((item) => item.action_type === 'page_view'),
    (item) => metaOf(item).path
  )
    .map((item) => ({ ...item, label: PAGE_LABELS[item.key] || item.key }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
  const actionCounts = countBy(periodActivities, (item) => item.action_type).slice(0, 8);

  const conciergeEvents = periodActivities.filter((item) => String(item.action_type || '').startsWith('concierge_'));
  const conciergeSessions = new Set();
  const engagedSessions = new Set();
  const conciergeTurnsBySession = new Map();
  const findSession = buildSessionLookup(sessions);
  conciergeEvents.forEach((item) => {
    const ts = time(item.created_at);
    const key = findSession(ts, identityOf(item)) || identityOf(item) || `anon:${dayKey(ts)}`;
    if (item.action_type === 'concierge_open' || item.action_type === 'concierge_message') conciergeSessions.add(key);
    if (item.action_type === 'concierge_message') {
      conciergeTurnsBySession.set(key, (conciergeTurnsBySession.get(key) || 0) + 1);
      if ((conciergeTurnsBySession.get(key) || 0) >= 2) engagedSessions.add(key);
    }
  });
  const conciergeMessages = conciergeEvents.filter((item) => item.action_type === 'concierge_message').length;
  const handoffLeads = periodLeads.filter((lead) => lead.lead_source === 'ai_concierge');
  const conciergeHandoffs = new Set([
    ...conciergeEvents.filter((item) => item.action_type === 'concierge_handoff').map((item) => metaOf(item).lead_id || item.id),
    ...handoffLeads.map((lead) => lead.id)
  ]).size;

  const concierge = {
    conversations: conciergeSessions.size,
    engaged: engagedSessions.size,
    messages: conciergeMessages,
    handoffs: conciergeHandoffs,
    avgTurns: conciergeSessions.size ? (conciergeMessages / conciergeSessions.size).toFixed(1) : '0.0',
    conversion: conciergeSessions.size ? Math.min(100, Math.round((conciergeHandoffs / conciergeSessions.size) * 100)) : 0,
    funnel: [
      { label: 'Opened', value: conciergeSessions.size },
      { label: 'Engaged', value: engagedSessions.size },
      { label: 'Lead Captured', value: conciergeHandoffs }
    ]
  };

  // Daily trend for the chart.
  const trendStart = now - chartDays * DAY_MS;
  const trend = [];
  for (let index = 0; index < chartDays; index += 1) {
    const start = trendStart + index * DAY_MS;
    const end = start + DAY_MS;
    const key = dayKey(start);
    trend.push({
      date: key,
      label: dayLabel(key),
      leads: periodLeads.filter((lead) => time(lead.created_at) >= start && time(lead.created_at) < end).length,
      sessions: periodSessions.filter((session) => session.start >= start && session.start < end).length,
      concierge: conciergeEvents.filter((item) => time(item.created_at) >= start && time(item.created_at) < end).length
    });
  }

  return {
    range: effectiveRange,
    chartDays,
    kpis: {
      leads: periodLeads.length,
      leadDelta: pctChange(periodLeads.length, previousLeads.length),
      sessions: periodSessions.length,
      sessionDelta: pctChange(periodSessions.length, previousSessions.length),
      visitors: uniqueVisitors,
      pageViews,
      avgPagesPerSession,
      avgSessionMinutes,
      qualified,
      conversionRate,
      bookedRevenue,
      totalEvents: periodActivities.length
    },
    deltas: {
      concierge: pctChange(
        conciergeEvents.length,
        previousActivities.filter((item) => String(item.action_type || '').startsWith('concierge_')).length
      )
    },
    pipeline: statusCounts,
    sources: sourceCounts,
    topServices: serviceCounts,
    topPages: pageCounts,
    actions: actionCounts,
    concierge,
    trend,
    recentActivities: sortedActivities.slice(0, 300)
  };
}
