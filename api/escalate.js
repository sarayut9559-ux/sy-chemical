const TARGET = 'Sarayutchemical@gmail.com';
const limited = new Map();
const json = (res, status, body) => res.status(status).setHeader('Cache-Control', 'no-store').json(body);

module.exports = async function handler(req, res) {
  // A public capability check avoids asking customers for contact details when
  // the sending integration has not been configured yet.
  if (req.method === 'GET') return json(res, 200, {
    available: Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL)
  });
  if (req.method !== 'POST') return json(res, 405, { ok: false, error: 'method' });
  const host = req.headers.host;
  const origin = req.headers.origin;
  let source;
  try { source = new URL(origin); } catch { return json(res, 403, { ok: false, error: 'origin' }); }
  if (!host || source.host !== host || !['https:', 'http:'].includes(source.protocol)) return json(res, 403, { ok: false, error: 'origin' });
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) return json(res, 415, { ok: false, error: 'content_type' });
  if (Number(req.headers['content-length'] || 0) > 12000) return json(res, 413, { ok: false, error: 'size' });
  const data = req.body || {};
  if (JSON.stringify(data).length > 12000) return json(res, 413, { ok: false, error: 'size' });
  if (data.website) return json(res, 200, { ok: true });
  const email = String(data.email || '').trim();
  const question = String(data.question || '').trim();
  const lang = data.language === 'en' ? 'en' : 'th';
  const messages = data.conversation;
  const id = String(data.requestId || '');
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || email.length > 254 ||
      question.length < 4 || question.length > 2000 || data.consent !== true ||
      !Array.isArray(messages) || messages.length > 12 ||
      !messages.every(m => ['user', 'bot'].includes(m?.role) && typeof m.text === 'string' && m.text.length <= 2000) ||
      !/^[a-zA-Z0-9-]{16,64}$/.test(id)) return json(res, 400, { ok: false, error: 'invalid' });

  // A small per-instance guard. Use a platform-wide WAF or store for stronger abuse controls.
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  const now = Date.now();
  if (limited.size > 1000) for (const [key, value] of limited) if (value.until < now) limited.delete(key);
  const entry = limited.get(ip) || { count: 0, until: now + 600000 };
  if (entry.until < now) { entry.count = 0; entry.until = now + 600000; }
  entry.count++;
  limited.set(ip, entry);
  if (entry.count > 3) return json(res, 429, { ok: false, error: 'rate' });

  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!key || !from) return json(res, 503, { ok: false, error: 'unconfigured' });
  const body = [
    'S.Y. Chemical website inquiry', 'Language: ' + lang, 'Reply to: ' + email,
    'Question:', question, '', 'Conversation:',
    ...messages.map(m => (m.role === 'user' ? 'Customer: ' : 'Website assistant: ') + m.text),
    '', 'Request ID: ' + id
  ].join('\n');
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + key,
        'Content-Type': 'application/json',
        'Idempotency-Key': id
      },
      body: JSON.stringify({
        from, to: [TARGET], reply_to: email,
        subject: '[S.Y. Chemical] Website inquiry / ' + id.slice(0, 8),
        text: body
      }),
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) return json(res, 502, { ok: false, error: 'delivery' });
    return json(res, 200, { ok: true });
  } catch {
    return json(res, 502, { ok: false, error: 'delivery' });
  }
};
