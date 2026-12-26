(function () {
  const search = document.getElementById('product-search');
  const cards = [...document.querySelectorAll('.product-card')];
  const filters = [...document.querySelectorAll('.filter-button')];
  const empty = document.getElementById('catalog-empty');
  const count = document.getElementById('product-count');
  const inquiry = document.getElementById('inquiry-form');
  if (!search || !cards.length || !inquiry) return;
  const en = inquiry.dataset.lang === 'en';
  let selected = 'all';
  // NFKC folds chemical subscripts, so "Na3P3O9" matches "Na₃P₃O₉".
  const normalize = value => String(value || '').normalize('NFKC').toLocaleLowerCase().trim();
  const searchable = cards.map(card => normalize(card.dataset.search));

  function update() {
    const term = normalize(search.value);
    let shown = 0;
    cards.forEach((card, index) => {
      const match = (selected === 'all' || card.dataset.category === selected)
        && (!term || searchable[index].includes(term));
      card.hidden = !match;
      if (match) shown++;
    });
    empty.hidden = shown !== 0;
    count.textContent = en ? `${shown} of ${cards.length} products` : `แสดง ${shown} จาก ${cards.length} รายการ`;
  }
  search.addEventListener('input', update);
  filters.forEach(button => button.addEventListener('click', () => {
    selected = button.dataset.filter;
    filters.forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    update();
  }));
  document.querySelectorAll('[data-product]').forEach(link => link.addEventListener('click', () => {
    const field = inquiry.elements.product;
    if ([...field.options].some(option => option.value === link.dataset.product)) {
      field.value = link.dataset.product;
      field.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }));
  document.querySelectorAll('[data-application]').forEach(link => link.addEventListener('click', () => {
    const field = inquiry.elements.application;
    const value = link.dataset.application;
    if ([...field.options].some(option => option.value === value)) {
      field.value = value;
      field.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }));
  const mobileMenu = document.querySelector('.mobile-menu');
  mobileMenu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { mobileMenu.open = false; }));
  update();
})();
