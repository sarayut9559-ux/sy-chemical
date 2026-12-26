const assert = require('node:assert/strict');
const handler = require('../api/escalate');

function makeResponse() {
  return {
    code: 200,
    status(value) { this.code = value; return this; },
    setHeader() { return this; },
    json(value) { this.body = value; return this; }
  };
}
function makeRequest(overrides = {}) {
  const { headers = {}, body = {}, ...rest } = overrides;
  return {
    method: 'POST',
    headers: { host: 'sy-chemical.vercel.app', origin: 'https://sy-chemical.vercel.app', 'content-type': 'application/json', 'x-forwarded-for': 'test-' + Math.random(), ...headers },
    body: {
      email: 'buyer@example.com', question: 'Please verify PAC 30% specifications',
      conversation: [{ role: 'user', text: 'Please verify PAC 30% specifications' }],
      language: 'en', consent: true, website: '',
      requestId: 'c534b358-1a18-400d-9b80-49ccbf028ac1',
      ...body
    },
    socket: { remoteAddress: '127.0.0.1' },
    ...rest
  };
}
(async () => {
  let res = makeResponse();
  await handler(makeRequest({ method: 'GET' }), res);
  assert.equal(res.code, 200);
  assert.equal(res.body.available, false);

  res = makeResponse();
  await handler(makeRequest({ headers: { origin: 'https://attacker.example' } }), res);
  assert.equal(res.code, 403);

  res = makeResponse();
  await handler(makeRequest({ body: { consent: false } }), res);
  assert.equal(res.code, 400);

  res = makeResponse();
  await handler(makeRequest({ body: { question: 'x'.repeat(2001) } }), res);
  assert.equal(res.code, 400);

  res = makeResponse();
  await handler(makeRequest(), res);
  assert.equal(res.code, 503);

  process.env.RESEND_API_KEY = 'test-secret';
  process.env.RESEND_FROM_EMAIL = 'Website <website@sy-chemical.com>';
  res = makeResponse();
  await handler(makeRequest({ method: 'GET' }), res);
  assert.equal(res.body.available, true);
  const originalFetch = global.fetch;
  let payload;
  global.fetch = async (url, options) => {
    payload = { url, options };
    return { ok: true };
  };
  res = makeResponse();
  await handler(makeRequest(), res);
  assert.equal(res.code, 200);
  assert.equal(payload.url, 'https://api.resend.com/emails');
  assert.deepEqual(JSON.parse(payload.options.body).to, ['Sarayutchemical@gmail.com']);
  assert.equal(JSON.parse(payload.options.body).reply_to, 'buyer@example.com');
  assert.equal(payload.options.headers['Idempotency-Key'], 'c534b358-1a18-400d-9b80-49ccbf028ac1');

  global.fetch = async () => ({ ok: false });
  res = makeResponse();
  await handler(makeRequest(), res);
  assert.equal(res.code, 502);
  global.fetch = originalFetch;
  console.log('Escalation API checks passed');
})().catch(error => { console.error(error); process.exitCode = 1; });
