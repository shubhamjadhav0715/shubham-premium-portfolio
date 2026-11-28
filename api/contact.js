import nodemailer from 'nodemailer';

const recipient = 'shubhamjadhav0715@gmail.com';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const maxAttempts = 5;
const windowMs = 60000;
const attempts = new Map();

function rateLimited(req) {
  const forwarded = req.headers['x-vercel-forwarded-for'];
  const client = (typeof forwarded === 'string' && forwarded.split(',')[0].trim()) || req.socket?.remoteAddress;
  if (!client) return false;

  const now = Date.now();
  for (const [key, entry] of attempts) {
    if (entry.expires <= now) attempts.delete(key);
  }
  const entry = attempts.get(client) || { count: 0, expires: now + windowMs };
  if (entry.count >= maxAttempts || (!attempts.has(client) && attempts.size >= 10000)) return true;
  entry.count += 1;
  attempts.set(client, entry);
  return false;
}

export default async function contact(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST.' });
  }

  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin && ![`https://${host}`, `http://${host}`].includes(origin)) {
    return res.status(403).json({ error: 'Invalid origin.' });
  }
  if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
    return res.status(415).json({ error: 'Use JSON.' });
  }
  if (Number(req.headers['content-length']) > 16384) {
    return res.status(413).json({ error: 'Message is too large.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { return res.status(400).json({ error: 'Invalid JSON.' }); }
  }
  const fields = ['name', 'email', 'subject', 'message'];
  if (!fields.every(field => typeof body?.[field] === 'string')) {
    return res.status(400).json({ error: 'All contact fields are required.' });
  }
  const [name, email, subject, message] = fields.map(field => body[field].trim());
  if (!name || !subject || !message || !emailPattern.test(email) ||
      [name, email, subject].some(value => value.length > 150 || /[\r\n]/.test(value)) ||
      message.length > 3000) {
    return res.status(400).json({ error: 'Check the contact fields.' });
  }
  if (body.website) return res.status(400).json({ error: 'Invalid submission.' });
  if (rateLimited(req)) {
    res.setHeader('Retry-After', '60');
    return res.status(429).json({ error: 'Try again in a minute.' });
  }

  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS?.replace(/\s/g, '');
  if (!user || !pass) return res.status(503).json({ error: 'Delivery is unavailable.' });

  try {
    const transport = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
      connectionTimeout: 4500,
      greetingTimeout: 4500,
      socketTimeout: 7000,
    });
    await transport.sendMail({
      from: user,
      to: recipient,
      replyTo: email,
      subject: 'Portfolio: ' + subject,
      text: ['From: ' + name, 'Email: ' + email, '', message].join('\n'),
    });
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Contact delivery failed', error.code || error.name);
    return res.status(502).json({ error: 'Delivery failed.' });
  }
}
