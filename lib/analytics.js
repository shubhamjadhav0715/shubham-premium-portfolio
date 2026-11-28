import { createHmac } from 'node:crypto';

const prefix = 'sj:analytics:v1:';
const retention = 95 * 86400;
export const events = ['page', 'section', 'project', 'resume', 'business', 'contact'];
export const sections = ['home','about','skills','services','projects','education','github','contact'];
export const visitors = /^[a-z0-9-]{20,64}$/i;
const devices = ['phone','tablet','desktop','other'];
const browsers = ['Safari','Firefox','Chrome','Edge','other'];
const referrals = ['direct','search','GitHub','LinkedIn','other'];

export function available() {
  try {
    return new URL(process.env.ANALYTICS_REDIS_URL).protocol === 'https:' &&
      Boolean(process.env.ANALYTICS_REDIS_TOKEN) && (process.env.ANALYTICS_OWNER_KEY?.length || 0) >= 24;
  } catch { return false; }
}

async function commands(items) {
  const response = await fetch(process.env.ANALYTICS_REDIS_URL.replace(/\/$/, '') + '/pipeline', {
    method:'POST', headers: { Authorization: 'Bearer ' + process.env.ANALYTICS_REDIS_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(items), signal: AbortSignal.timeout(2400),
  });
  if (!response.ok) throw new Error('Analytics storage unavailable');
  const data = await response.json();
  if (!Array.isArray(data) || data.some(item => item.error)) throw new Error('Analytics storage rejected the request');
  return data.map(item => item.result);
}

function day(date) { return date.toISOString().slice(0,10); }

export async function record(event, req = {}) {
  if (!available()) return false;
  const date = day(new Date());
  const key = prefix + date;
  const metrics = [[event.kind, 1]];
  let unique;
  if (event.kind === 'section' && sections.includes(event.section)) metrics.push(['section:' + event.section, 1]);
  if (event.kind === 'page') {
    const country = req.headers?.['x-vercel-ip-country'];
    metrics.push(['device:' + (devices.includes(event.device) ? event.device : 'other'), 1],
      ['browser:' + (browsers.includes(event.browser) ? event.browser : 'other'), 1],
      ['referral:' + (referrals.includes(event.referral) ? event.referral : 'other'), 1]);
    if (typeof country === 'string' && /^[A-Z]{2}$/.test(country)) metrics.push(['country:' + country, 1]);
    if (typeof event.visitor === 'string' && visitors.test(event.visitor)) {
      const id = createHmac('sha256', process.env.ANALYTICS_OWNER_KEY).update(event.visitor).digest('hex');
      unique = [['PFADD', key + ':unique', id], ['EXPIRE', key + ':unique', retention]];
    }
  }
  const work = metrics.map(([field,value]) => ['HINCRBY', key, field, value]);
  await commands([...work, ['EXPIRE', key, retention], ...(unique || [])]);
  return true;
}

export async function report() {
  const now = Date.now();
  const days = Array.from({ length: 30 }, (_, i) => day(new Date(now - (29-i)*86400000)));
  const keys = days.map(date => prefix + date);
  const rows = await commands([...keys.map(key => ['HGETALL', key]), ['PFCOUNT', ...keys.map(key => key + ':unique')]]);
  const visitors = Number(rows.pop()) || 0;
  const totals = {};
  const daily = rows.map((raw,index) => {
    const pairs = Array.isArray(raw) ? raw.reduce((acc,cell,i) => {
      if (i%2===0) acc[cell] = raw[i+1];
      return acc;
    },{}) : (raw || {});
    for (const [metric,count] of Object.entries(pairs)) totals[metric] = (totals[metric] || 0) + Number(count);
    return { date:days[index], views:Number(pairs.page) || 0 };
  });
  const monthly = {};
  daily.forEach(row => { const month=row.date.slice(0,7); monthly[month]=(monthly[month]||0)+row.views; });
  return { visitors, totals, daily, monthly };
}
