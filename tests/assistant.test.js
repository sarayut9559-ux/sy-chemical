const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function element() {
  return {
    hidden: false, value: '', textContent: '', checked: false,
    listeners: {}, children: [],
    validity: { valid: true },
    addEventListener(event, fn) { this.listeners[event] = fn; },
    appendChild(child) { this.children.push(child); },
    setAttribute() {}, focus() {}
  };
}
function setup(language) {
  const names = ['.sy-chat-toggle','.sy-chat-panel','.sy-chat-close','.sy-chat-messages','.sy-chat-form','.sy-chat-question','.sy-chat-handoff','.sy-chat-email','.sy-chat-consent','.sy-chat-status','.sy-chat-handoff-submit','.sy-chat-honey'];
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
    window: { location: { protocol: 'https:' } },
    crypto: { randomUUID: () => 'c534b358-1a18-400d-9b80-49ccbf028ac1' },
    fetch: async (url, options) => { request = { url, options }; return { ok: true }; },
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
  console.log('Bilingual assistant checks passed');
})().catch(error => { console.error(error); process.exitCode = 1; });
