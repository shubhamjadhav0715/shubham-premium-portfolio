import { createHash } from 'node:crypto';

export function sameOrigin(req) {
  const origin = req.headers.origin;
  if (origin) {
    try {
      const url = new URL(origin);
      return url.host === req.headers.host && ['http:', 'https:'].includes(url.protocol);
    } catch { return false; }
  }
  return req.headers['sec-fetch-site'] !== 'cross-site';
}

export function jsonBody(req, maxBytes) {
  const contentType = req.headers['content-type']?.split(';')[0].trim();
  if (contentType !== 'application/json') return { status: 415 };
  if (Number(req.headers['content-length']) > maxBytes) return { status: 413 };
  try {
    const serial = typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? null);
    if (Buffer.byteLength(serial) > maxBytes) return { status: 413 };
    const result = JSON.parse(serial);
    return result && typeof result === 'object' && !Array.isArray(result) ? { result } : { status: 400 };
  } catch { return { status: 400 }; }
}

export function limiter(limit, windowMs = 60000) {
  const entries = new Map();
  let sweepAt = 0;
  return req => {
    const forwarded = req.headers['x-vercel-forwarded-for'];
    const ip = (typeof forwarded === 'string' && forwarded.split(',')[0].trim()) || req.socket?.remoteAddress || 'unknown';
    const key = createHash('sha256').update(ip).digest('base64url');
    const now = Date.now();
    if (now > sweepAt) {
      for (const [oldKey, entry] of entries) {
        if (entry.expires <= now) entries.delete(oldKey);
      }
      sweepAt = now + 15000;
    }
    let entry = entries.get(key);
    if (!entry || entry.expires <= now) {
      if (entries.size >= 5000) return true;
      entry = { count: 0, expires: now + windowMs };
      entries.set(key, entry);
    }
    entry.count++;
    return entry.count > limit;
  };
}
