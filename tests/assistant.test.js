const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function element() {
  return {
    hidden: false, value: '', textContent: '', checked: false, style: {},
    listeners: {}, children: [],
    validity: { valid: true },
    addEventListener(event, fn) { this.listeners[event] = fn; },
    appendChild(child) { this.children.push(child); },
    setAttribute() {}, focus() {}
  };
}
function setup(language, { protocol = 'https:', uuid = true, fetchOk = true, available = true } = {}) {
  const names = ['.sy-chat-toggle','.sy-chat-panel','.sy-chat-close','.sy-chat-messages','.sy-chat-form','.sy-chat-question','.sy-chat-handoff','.sy-chat-email','.sy-chat-consent','.sy-chat-consent-copy','.sy-chat-note','.sy-chat-status','.sy-chat-handoff-submit','.sy-chat-honey'];
  const els = Object.fromEntries(names.map(name => [name, element()]));
  const root = {
    dataset: { lang: language },
    querySelector: selector => els[selector],
    querySelectorAll: () => [],
    addEventListener() {}
  };
  els['.sy-chat-panel'].hidden = true;
  els['.sy-chat-handoff'].hidden = true;
  let request;
  const context = {
    document: {
      getElementById: () => root,
      createElement: () => element()
    },
    window: { location: { protocol } },
    crypto: uuid ? { randomUUID: () => 'c534b358-1a18-400d-9b80-49ccbf028ac1' } : {},
    TextEncoder,
    fetch: async (url, options) => {
      if (options?.method === 'GET') return { ok: true, json: async () => ({ available }) };
      request = { url, options };
      return { ok: fetchOk };
    },
    console
  };
  vm.runInNewContext(fs.readFileSync('assistant.js','utf8'), context);
  const event = { preventDefault() {} };
  return { els, event, getRequest: () => request };
}

(async () => {
  for (const [language, basic, specific] of [
    ['th','มีสินค้าอะไรบ้าง','PAC ราคาเท่าไร'],
    ['en','What products do you offer?','What is the PAC price?']
  ]) {
    const { els, event, getRequest } = setup(language);
    els['.sy-chat-toggle'].listeners.click();
    assert.equal(els['.sy-chat-panel'].hidden, false);
    els['.sy-chat-question'].value = basic;
    els['.sy-chat-form'].listeners.submit(event);
    assert.equal(els['.sy-chat-handoff'].hidden, true);
    assert.match(els['.sy-chat-messages'].children.at(-1).textContent, /PAC/);
    els['.sy-chat-question'].value = basic + (language === 'th' ? ' ราคาเท่าไร' : ' and what is the price?');
    els['.sy-chat-form'].listeners.submit(event);
    assert.equal(els['.sy-chat-handoff'].hidden, false, 'mixed intent must reach a person');
    els['.sy-chat-question'].value = specific;
    els['.sy-chat-form'].listeners.submit(event);
    assert.equal(els['.sy-chat-handoff'].hidden, false);
    els['.sy-chat-email'].value = 'buyer@example.com';
    els['.sy-chat-consent'].checked = true;
    await els['.sy-chat-handoff'].listeners.submit(event);
    assert.equal(getRequest().url, '/api/escalate');
    const body = JSON.parse(getRequest().options.body);
    assert.equal(body.email, 'buyer@example.com');
    assert.equal(body.question, specific);
    assert.equal(body.consent, true);
    assert.equal(els['.sy-chat-handoff'].hidden, true);
  }
  {
    const { els, event, getRequest } = setup('th', { uuid: false });
    els['.sy-chat-toggle'].listeners.click();
    els['.sy-chat-question'].value = 'PAC';
    els['.sy-chat-form'].listeners.submit(event);
    assert.equal(els['.sy-chat-handoff'].hidden, true, 'too-short question cannot be sent to API');
    for (let i = 0; i < 7; i++) {
      els['.sy-chat-question'].value = 'ฉ'.repeat(1700) + i;
      els['.sy-chat-form'].listeners.submit(event);
    }
    els['.sy-chat-email'].value = 'buyer@example.com';
    els['.sy-chat-consent'].checked = true;
    await els['.sy-chat-handoff'].listeners.submit(event);
    const raw = getRequest().options.body;
    const body = JSON.parse(raw);
    assert.ok(new TextEncoder().encode(raw).length <= 12000, 'request must fit API body limit');
    assert.ok(body.conversation.length <= 12);
    assert.match(body.requestId, /^[a-zA-Z0-9-]{16,64}$/);
  }
  for (const options of [{ protocol: 'file:' }, { fetchOk: false }]) {
    const { els, event } = setup('en', options);
    els['.sy-chat-toggle'].listeners.click();
    els['.sy-chat-question'].value = 'What is the PAC price?';
    els['.sy-chat-form'].listeners.submit(event);
    els['.sy-chat-email'].value = 'buyer@example.com';
    els['.sy-chat-consent'].checked = true;
    await els['.sy-chat-handoff'].listeners.submit(event);
    const link = els['.sy-chat-status'].children.at(-1);
    assert.match(link.href, /^mailto:Sarayutchemical@gmail\.com\?/);
    assert.match(decodeURIComponent(link.href), /What is the PAC price/);
    assert.equal(els['.sy-chat-handoff'].hidden, false);
  }
  {
    const { els, event, getRequest } = setup('th', { available: false });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(els['.sy-chat-handoff-submit'].textContent, 'เตรียมร่างอีเมล ↗');
    assert.match(els['.sy-chat-consent-copy'].textContent, /ตรวจสอบก่อนกดส่งเอง/);
    assert.match(els['.sy-chat-note'].textContent, /ระบบส่งอัตโนมัติยังไม่พร้อม/);
    els['.sy-chat-toggle'].listeners.click();
    els['.sy-chat-question'].value = 'PAC 30% ราคาเท่าไร';
    els['.sy-chat-form'].listeners.submit(event);
    assert.match(els['.sy-chat-messages'].children.at(-1).textContent, /กำลังตั้งค่า/);
    els['.sy-chat-email'].value = 'buyer@example.com';
    els['.sy-chat-consent'].checked = true;
    await els['.sy-chat-handoff'].listeners.submit(event);
    assert.equal(getRequest(), undefined, 'unconfigured service must not POST private chat data');
    assert.match(els['.sy-chat-status'].children.at(-1).href, /^mailto:Sarayutchemical@gmail\.com\?/);
  }
  console.log('Bilingual assistant checks passed');
})().catch(error => { console.error(error); process.exitCode = 1; });
