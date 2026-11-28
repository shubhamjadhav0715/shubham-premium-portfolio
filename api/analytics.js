import { createHash, timingSafeEqual } from 'node:crypto';
import { available, events, record, report, sections, visitors } from '../lib/analytics.js';
import { jsonBody, limiter, sameOrigin } from '../lib/request.js';

const postLimit = limiter(24);
const loginLimit = limiter(8);
const allowedEvents = events.filter(event => event !== 'contact');
const digest = text => createHash('sha256').update(text).digest();
const escape = text => String(text).replace(/[&<>"']/g, character => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[character]);
const labels = { page:'Page views', section:'Section visits', project:'Project clicks', resume:'Résumé downloads', business:'Business WhatsApp clicks', contact:'Contact submissions' };

function owner(req) {
  const header = req.headers.authorization;
  if (typeof header !== 'string' || !/^Basic [A-Za-z0-9+/=]{16,256}$/.test(header)) return false;
  const value = Buffer.from(header.slice(6), 'base64').toString();
  return timingSafeEqual(digest(value), digest('owner:' + process.env.ANALYTICS_OWNER_KEY));
}

function html({ visitors, totals, daily, monthly }) {
  const table = (heading, rows) => '<h2>'+heading+'</h2><table><thead><tr><th scope="col">Category</th><th scope="col">Count</th></tr></thead><tbody>'+
    rows.map(([label,value]) => '<tr><td>'+escape(label)+'</td><td>'+escape(value)+'</td></tr>').join('')+'</tbody></table>';
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Owner analytics</title><link rel="stylesheet" href="/analytics.css"><main><h1>Owner analytics</h1><p>Last 30 UTC days. Counts include consenting visitors only.</p>'+
    table('Summary', [['Estimated unique visitors', visitors], ...events.map(event=>[labels[event],totals[event]||0])])+
    table('Daily views', daily.map(row=>[row.date,row.views]))+table('Views by month within this window',Object.entries(monthly))+
    ['section','device','browser','referral','country'].map(group => table(group[0].toUpperCase()+group.slice(1),
      Object.entries(totals).filter(([key]) => key.startsWith(group+':')).sort((a,b)=>b[1]-a[1]).map(([key,value])=>[key.split(':')[1],value]))).join('')+
    '</main></html>';
}

export default async function analytics(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  if (req.method === 'GET' && new URL(req.url,'http://localhost').searchParams.has('availability')) {
    return res.json({ available: available() });
  }
  if (!available()) return res.status(503).json({ error:'Analytics is not configured.' });
  if (req.method === 'GET') {
    if (!owner(req)) {
      if (loginLimit(req)) return res.status(429).end();
      res.setHeader('WWW-Authenticate','Basic realm="Portfolio owner", charset="UTF-8"');
      return res.status(401).end();
    }
    try { return res.setHeader('Content-Type','text/html; charset=utf-8').send(html(await report())); }
    catch { return res.status(503).json({ error:'Analytics storage unavailable.' }); }
  }
  if (req.method !== 'POST') { res.setHeader('Allow','GET, POST'); return res.status(405).end(); }
  if (!sameOrigin(req)) return res.status(403).end();
  if (postLimit(req)) return res.status(429).end();
  const { result, status } = jsonBody(req, 1024);
  if (status) return res.status(status).end();
  if (result.consent !== true || !allowedEvents.includes(result.kind) || (typeof result.visitor !== 'string' || !visitors.test(result.visitor)) ||
      (result.kind === 'section' && !sections.includes(result.section))) return res.status(400).end();
  try { await record(result,req); return res.status(204).end(); }
  catch { return res.status(503).end(); }
}
