const key = 'sj-analytics-id';

export function analyticsId() {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function allowAnalytics(allowed) {
  try {
    if (allowed) localStorage.setItem(key, analyticsId() || crypto.randomUUID());
    else localStorage.removeItem(key);
    return Boolean(analyticsId());
  } catch { return false; }
}

function dimensions() {
  const ua = navigator.userAgent;
  const device = /iPad|Tablet|Android(?!.*Mobile)/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    ? 'tablet' : /Mobi/i.test(ua) ? 'phone' : 'desktop';
  const browser = /Edg[eAiOS]?\//.test(ua) ? 'Edge' : /Firefox|FxiOS/.test(ua) ? 'Firefox' :
    /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'other';
  let referral = 'direct';
  if (document.referrer) {
    const host = new URL(document.referrer).hostname;
    if (host !== location.hostname) referral = /(^|\.)github\.com$/.test(host) ? 'GitHub' :
      /(^|\.)linkedin\.com$/.test(host) ? 'LinkedIn' : /(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com)$/.test(host) ? 'search' : 'other';
  }
  return { device, browser, referral };
}

export function track(kind, detail = {}) {
  const visitor = analyticsId();
  if (!visitor) return;
  fetch('/api/analytics', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
    body: JSON.stringify({ kind, visitor, consent: true, ...detail, ...(kind === 'page' ? dimensions() : {}) }),
  }).catch(() => {});
}
