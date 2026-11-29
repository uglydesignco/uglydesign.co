// Signed client agreement: emails the signed PDF to the client (welcome) and to Eric (notification) through Resend.
// Netlify env vars: RESEND_API_KEY (required), MAIL_FROM, NOTIFY_TO (optional overrides).

const FROM = process.env.MAIL_FROM || 'ugly design co. <eric@uglydesign.co>';
const NOTIFY = process.env.NOTIFY_TO || 'eric@uglydesign.co';
const SITE = 'https://uglydesign.co';
const MAX_PDF_BYTES = 3 * 1024 * 1024;

const C = { paper: '#f4f1ea', paper2: '#ebe6db', ink: '#202728', muted: '#5b574f', red: '#e1251b', line: '#d8d2c4' };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const NEXT = {
  'Done for you': [
    'I\'ll send a Square link to put a card on file for your $199/month plan. Billing starts when I start building.',
    'We\'ll set up a kickoff to talk through your business, what\'s working, and what isn\'t.',
    'You send me your content: logo, photos, menus, hours, whatever makes you you. I\'ll take it from there.'
  ],
  'Own it': [
    'I\'ll send your $750 build invoice through Square. Bank transfer or card both work.',
    'We\'ll set up a kickoff to talk through your business, what\'s working, and what isn\'t.',
    'You send me your content: logo, photos, menus, hours. Your $29/month starts the day we launch.'
  ]
};

function shell({ preheader, body }) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>ugly design co.</title></head>
<body style="margin:0;padding:0;background:${C.paper};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.paper};"><tr><td align="center" style="padding:32px 14px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;">
<tr><td style="padding:0 0 22px;">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr>
    <td style="padding-right:12px;"><img src="${SITE}/apple-touch-icon.png" width="52" height="52" alt="ugly design co." style="display:block;border-radius:50%;border:0;"></td>
    <td style="font-family:Georgia,'Times New Roman',serif;font-weight:bold;font-size:20px;color:${C.ink};">ugly design co.</td>
  </tr></table>
</td></tr>
<tr><td style="background:#ffffff;border:2px solid ${C.ink};box-shadow:8px 8px 0 ${C.red};padding:34px 30px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:${C.ink};">
${body}
</td></tr>
<tr><td style="padding:26px 4px 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:${C.muted};">
  ugly design co. &middot; Council Bluffs, Iowa<br>
  <a href="${SITE}" style="color:${C.ink};">uglydesign.co</a> &middot; <a href="tel:+14025770670" style="color:${C.ink};">(402) 577-0670</a> &middot; <a href="mailto:eric@uglydesign.co" style="color:${C.ink};">eric@uglydesign.co</a>
</td></tr>
</table></td></tr></table></body></html>`;
}

const kicker = t => `<div style="display:inline-block;border:2px solid ${C.ink};padding:3px 9px;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;margin-bottom:16px;">${esc(t)}</div>`;
const h1 = t => `<h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:34px;line-height:1.08;font-weight:bold;color:${C.ink};">${t}</h1>`;
const p = t => `<p style="margin:0 0 14px;">${t}</p>`;
const rows = pairs => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 20px;border-top:2px solid ${C.line};">${pairs.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:9px 12px 9px 0;border-bottom:1px solid ${C.line};font-size:12px;font-weight:bold;letter-spacing:.5px;text-transform:uppercase;color:${C.muted};white-space:nowrap;vertical-align:top;">${esc(k)}</td><td style="padding:9px 0;border-bottom:1px solid ${C.line};font-weight:bold;">${esc(v)}</td></tr>`).join('')}</table>`;
const pen = t => `<div style="font-family:'Comic Sans MS','Bradley Hand',cursive;color:${C.red};font-size:22px;margin-top:6px;">${esc(t)}</div>`;

function clientEmail(d) {
  const first = d.name.split(/\s+/)[0];
  const steps = (NEXT[d.plan] || NEXT['Done for you']).map((s, i) => `<tr><td style="vertical-align:top;padding:0 12px 12px 0;font-weight:bold;color:${C.red};font-size:13px;">0${i + 1}</td><td style="padding:0 0 12px;">${esc(s)}</td></tr>`).join('');
  return shell({
    preheader: `Welcome to ugly, ${first}. Your signed agreement is attached.`,
    body: `${kicker('Welcome to ugly')}
${h1(`You're in, ${esc(first)}.<br>Let's make something&nbsp;ugly.`)}
${p(`Thanks for trusting me with ${esc(d.business)}'s website. The agreement's signed, so it's official: you run the business, and I'll make sure your site pulls its weight.`)}
${p(`Your signed copy is attached to this email. Hang on to it.`)}
${rows([['Plan', d.plan], ['Signed', d.signedAtLocal], ['Signed by', d.title ? `${d.name}, ${d.title}` : d.name]])}
<h2 style="margin:6px 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:22px;color:${C.ink};">What happens next</h2>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 18px;">${steps}</table>
${p(`Questions in the meantime? Just reply to this email. It comes straight to me.`)}
<p style="margin:18px 0 0;">Glad you're here,<br><strong>Eric Wendt</strong><br><span style="color:${C.muted};">ugly design co.</span></p>
${pen('the name is the joke. the work isn’t.')}`
  });
}

function notifyEmail(d) {
  const todo = d.plan === 'Own it'
    ? 'Send the $750 build invoice in Square (item: Own It Website Build). Start the Own It subscription at launch.'
    : 'Start the Done For You subscription in Square and send the card-on-file request.';
  return shell({
    preheader: `${d.business} signed the ${d.plan} agreement.`,
    body: `${kicker('New signature')}
${h1(`${esc(d.business)} signed.`)}
${p(`${esc(d.name)} just signed the <strong>${esc(d.plan)}</strong> agreement. The signed PDF is attached, and they've been sent a copy with a welcome note.`)}
${rows([['Business', d.business], ['Signer', d.title ? `${d.name}, ${d.title}` : d.name], ['Email', d.email], ['Phone', d.phone], ['Plan', d.plan], ['Signed', d.signedAtLocal]])}
<div style="background:${C.paper};border-left:4px solid ${C.red};padding:12px 14px;margin:0 0 4px;"><strong>Your move:</strong> ${esc(todo)}</div>`
  });
}

async function send(key, msg) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(msg)
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
  return r.json();
}

export default async req => {
  if (req.method !== 'POST') return json(405, { error: 'Method not allowed' });
  const key = process.env.RESEND_API_KEY;
  if (!key) return json(500, { error: 'Email is not configured' });

  let d;
  try { d = await req.json(); } catch { return json(400, { error: 'Bad request' }); }
  if (d.bot) return json(200, { ok: true }); // honeypot

  const clean = k => String(d[k] ?? '').trim().slice(0, 200);
  const data = Object.fromEntries(['name', 'title', 'business', 'email', 'phone', 'plan', 'signedAtLocal', 'filename'].map(k => [k, clean(k)]));
  if (!data.name || !data.business || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return json(400, { error: 'Missing details' });
  if (!['Done for you', 'Own it'].includes(data.plan)) return json(400, { error: 'Unknown plan' });

  const pdf = String(d.pdf || '');
  if (!/^[A-Za-z0-9+/=]+$/.test(pdf) || pdf.length * 0.75 > MAX_PDF_BYTES || !Buffer.from(pdf.slice(0, 8), 'base64').toString().startsWith('%PDF')) return json(400, { error: 'Bad PDF' });
  const filename = (data.filename || 'ugly-design-co-agreement.pdf').replace(/[^\w.-]/g, '-');
  const attachments = [{ filename, content: pdf }];

  try {
    await send(key, {
      from: FROM, to: [data.email], reply_to: NOTIFY,
      subject: `Welcome to ugly. Your signed agreement is attached.`,
      html: clientEmail(data), attachments
    });
    await send(key, {
      from: FROM, to: [NOTIFY], reply_to: data.email,
      subject: `New signature: ${data.business} (${data.plan})`,
      html: notifyEmail(data), attachments
    });
  } catch (e) {
    console.error(e);
    return json(502, { error: 'Email failed' });
  }
  return json(200, { ok: true });
};
