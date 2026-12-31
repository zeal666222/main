const VISITOR_KEY = 'ka_visitor_id';

export function getVisitorId() {
  if (typeof window === 'undefined') return null;
  try {
    let id = window.localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = window.crypto?.randomUUID?.() || `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

// Fire-and-forget activity telemetry. Never include message bodies or personal data here.
export function trackActivity(actionType, metadata = {}) {
  if (typeof window === 'undefined' || !actionType) return;
  const visitorId = getVisitorId();
  const payload = JSON.stringify({
    action_type: actionType,
    metadata: { ...metadata, ...(visitorId ? { visitor_id: visitorId } : {}) }
  });
  try {
    fetch('/api/activity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true
    }).catch(() => {});
  } catch {}
}
