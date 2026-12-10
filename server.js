const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const RECIPIENT = process.env.INQUIRY_RECIPIENT || 'replace.laurence@gmail.com';

const LIMITS = {
  company: 120, email: 160, category: 60, inventoryType: 60,
  quantity: 120, location: 120, followup: 40, notes: 800
};
const REQUIRED = ['company', 'email', 'category', 'inventoryType', 'quantity', 'location', 'followup'];
const LABELS = {
  company: 'Company name', email: 'Business email', category: 'Product category',
  inventoryType: 'Inventory type', quantity: 'Approximate quantity', location: 'Location of stock',
  followup: 'Preferred follow-up', notes: 'Additional notes'
};

app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 465),
      secure: String(process.env.SMTP_SECURE || 'true') === 'true',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    })
  : null;

const clean = (v, max) => String(v ?? '').trim().slice(0, max);
const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const oneLine = v => v.replace(/[\r\n]+/g, ' ');

app.post('/api/inquiries', async (req, res) => {
  const body = req.body || {};

  // Honeypot: bots fill hidden fields. Pretend success, send nothing.
  if (body.website) return res.json({ ok: true });

  const d = {};
  for (const key of Object.keys(LIMITS)) d[key] = clean(body[key], LIMITS[key]);

  const missing = REQUIRED.filter(k => !d[k]);
  if (missing.length || !validEmail(d.email) || body.consent !== true) {
    return res.status(400).json({ ok: false, error: 'Please complete all required fields and confirm the consent statement.' });
  }

  if (!transporter) {
    console.error('SMTP is not configured. Set SMTP_HOST, SMTP_USER and SMTP_PASS.');
    return res.status(503).json({ ok: false, error: 'Inquiries cannot be sent right now. Please try again later.' });
  }

  const lines = Object.keys(LABELS).map(k => `${LABELS[k]}: ${d[k] || '-'}`);
  lines.push('', `Submitted: ${new Date().toISOString()}`, 'Consent given: yes');

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: RECIPIENT,
      replyTo: d.email,
      subject: oneLine(`RePlace inquiry: ${d.inventoryType} from ${d.company}`),
      text: lines.join('\n')
    });
    res.json({ ok: true });
  } catch (err) {
    console.error('Email send failed:', err.message);
    res.status(502).json({ ok: false, error: 'We could not send your inquiry. Please try again later.' });
  }
});

app.listen(PORT, () => console.log(`RePlace running on http://localhost:${PORT}`));
