const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function emitter(extra = {}) {
  const listeners = {};
  return {
    ...extra,
    addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
    dispatchEvent(event) { (listeners[event.type] || []).forEach(fn => fn(event)); },
    emit(type) { this.dispatchEvent({ type, preventDefault() {} }); }
  };
}

function setup(language, file) {
  const html = fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');
  const cards = [...html.matchAll(/<article class="product-card" data-category="([^"]+)" data-search="([^"]+)"/g)]
    .map(([, category, search]) => ({ dataset: { category, search }, hidden: false }));
  const filters = [...html.matchAll(/<button type="button" class="filter-button[^"]*" data-filter="([^"]+)"/g)]
    .map(([, filter]) => emitter({
      dataset: { filter },
      classList: { toggle() {} },
      setAttribute() {}
    }));
  const formHtml = html.match(/<form id="inquiry-form"[^>]*>([\s\S]*?)<\/form>/)?.[1];
  assert.ok(formHtml, `${language}: inquiry form missing`);
  function select(name) {
    const optionsHtml = formHtml.match(new RegExp(`<select name="${name}"[^>]*>([\\s\\S]*?)<\\/select>`))?.[1];
    assert.ok(optionsHtml, `${language}: ${name} select missing`);
    const options = [...optionsHtml.matchAll(/<option(?: value="([^"]*)")?>([^<]*)<\/option>/g)]
      .map(([, value, textContent]) => ({ value: value ?? textContent, textContent }));
    const field = emitter({ options, value: options[0].value });
    Object.defineProperty(field, 'selectedOptions', { get: () => options.filter(option => option.value === field.value) });
    return field;
  }
  const application = select('application');
  const product = select('product');
  const form = emitter({
    dataset: { lang: language },
    elements: { application, product, quantity: { value: '' }, destination: { value: '' }, details: { value: '' } },
    reportValidity() { return Boolean(application.value && product.value); }
  });
  for (const field of [application, product]) {
    field.addEventListener('change', () => form.emit('change'));
  }
  const links = (attribute) => [...html.matchAll(new RegExp(`data-${attribute}="([^"]+)"`, 'g'))]
    .map(([, value]) => emitter({ dataset: { [attribute]: value } }));
  const productLinks = links('product');
  const applicationLinks = links('application');
  const search = emitter({ value: '' });
  const empty = { hidden: true };
  const count = { textContent: '' };
  const result = { hidden: true, scrollIntoView(options) { this.scroll = options; } };
  const preview = { textContent: '' };
  const send = { href: '', removeAttribute(name) { if (name === 'href') this.href = null; } };
  const ids = {
    'product-search': search, 'catalog-empty': empty, 'product-count': count,
    'inquiry-form': form, 'inquiry-result': result, 'inquiry-preview': preview, 'inquiry-send': send
  };
  const callbacks = [];
  const document = {
    getElementById: id => ids[id],
    querySelectorAll: selector => ({
      '.product-card': cards, '.filter-button': filters,
      '[data-product]': productLinks, '[data-application]': applicationLinks
    })[selector] || [],
    querySelector: () => null,
    addEventListener(type, fn) { if (type === 'DOMContentLoaded') callbacks.push(fn); }
  };
  class DOMEvent { constructor(type) { this.type = type; } }
  class FormDataMock {
    constructor(source) { this.source = source; }
    get(name) { return this.source.elements[name]?.value; }
  }
  const context = { document, Event: DOMEvent, FormData: FormDataMock, window: { matchMedia: () => ({ matches: true }) }, encodeURIComponent };
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '..', 'catalog.js'), 'utf8'), context);
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '..', 'guide.js'), 'utf8'), context);
  callbacks.forEach(fn => fn());
  return { cards, filters, search, empty, count, form, result, preview, send, productLinks, applicationLinks };
}

const productSequences = [];
for (const [language, file, application] of [
  ['th', 'index.html', 'ระบบประปา'],
  ['en', 'en/index.html', 'Waterworks']
]) {
  const ui = setup(language, file);
  assert.equal(ui.cards.length, 17);
  assert.equal(ui.productLinks.length, 17);
  productSequences.push(ui.productLinks.map(link => link.dataset.product));
  for (const link of ui.productLinks) {
    assert.ok(ui.form.elements.product.options.some(option => option.value === link.dataset.product),
      `${language}: product card must map to an inquiry option: ${link.dataset.product}`);
  }
  for (const link of ui.applicationLinks) {
    assert.ok(ui.form.elements.application.options.some(option => option.value === link.dataset.application),
      `${language}: application card must map to an inquiry option: ${link.dataset.application}`);
  }
  assert.match(ui.count.textContent, /17/);
  ui.search.value = 'Na3P3O9';
  ui.search.emit('input');
  assert.equal(ui.cards.filter(card => !card.hidden).length, 1, `${language}: ASCII formula search`);
  ui.filters.find(filter => filter.dataset.filter === 'coagulation').emit('click');
  assert.equal(ui.cards.filter(card => !card.hidden).length, 0);
  assert.equal(ui.empty.hidden, false);
  ui.filters.find(filter => filter.dataset.filter === 'all').emit('click');
  ui.search.value = '';
  ui.search.emit('input');
  assert.equal(ui.cards.filter(card => !card.hidden).length, 17);

  ui.productLinks.find(link => link.dataset.product === 'Sodium Trimetaphosphate').emit('click');
  assert.equal(ui.form.elements.product.value, 'Sodium Trimetaphosphate');
  ui.applicationLinks.find(link => link.dataset.application === application).emit('click');
  assert.equal(ui.form.elements.application.value, application);
  ui.form.emit('submit');
  assert.equal(ui.result.hidden, false);
  assert.match(ui.preview.textContent, /Sodium Trimetaphosphate/);
  if (language === 'th') assert.match(ui.preview.textContent, /โซเดียมไตรเมตาฟอสเฟต/);
  assert.match(ui.send.href, /^https:\/\/wa\.me\/8562059951727\?text=/);
  assert.equal(ui.result.scroll.behavior, 'auto');

  ui.form.elements.quantity.value = '5 MT';
  ui.form.emit('input');
  assert.equal(ui.result.hidden, true, `${language}: edited form must invalidate draft`);
  assert.equal(ui.send.href, null);
  ui.form.emit('submit');
  assert.match(ui.preview.textContent, /5 MT/);
  ui.productLinks.find(link => link.dataset.product === 'Sodium Tripolyphosphate').emit('click');
  assert.equal(ui.result.hidden, true, `${language}: product shortcut must invalidate draft`);
}
assert.deepEqual(productSequences[0], productSequences[1], 'TH and EN product catalogues should map to the same products');
console.log('Bilingual catalog and inquiry checks passed');
