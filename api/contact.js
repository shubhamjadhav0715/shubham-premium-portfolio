import nodemailer from 'nodemailer';
import { record } from '../lib/analytics.js';
import { jsonBody, limiter, sameOrigin } from '../lib/request.js';

const recipient = 'shubhamjadhav0715@gmail.com';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const rateLimited = limiter(5);
const categories = { job: 'Job Opportunity', freelance: 'Freelance Project', business: 'Business Enquiry', collaboration: 'Collaboration', general: 'General Enquiry' };

export default async function contact(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST.' });
  }

  if (!sameOrigin(req)) return res.status(403).json({ error: 'Invalid origin.' });
  const { status, result: body } = jsonBody(req, 16384);
  if (status) return res.status(status).json({ error: 'Invalid request body.' });
  const category = body.category ?? 'general';
  if (typeof category !== 'string' || !Object.hasOwn(categories, category)) {
    return res.status(400).json({ error: 'Invalid enquiry category.' });
  }
  if (['business', 'freelance'].includes(category) && process.env.PORTFOLIO_BUSINESS_MODE !== 'commercial') {
    return res.status(403).json({ error: 'This enquiry category is unavailable.' });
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
      text: ['From: ' + name, 'Email: ' + email, 'Category: ' + categories[category], '', message].join('\n'),
    });
    if (body.analyticsConsent === true) await record({ kind: 'contact' }, req).catch(() => {});
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Contact delivery failed', error.code || error.name);
    return res.status(502).json({ error: 'Delivery failed.' });
  }
}
