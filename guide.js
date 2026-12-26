document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('inquiry-form');
  const result = document.getElementById('inquiry-result');
  const preview = document.getElementById('inquiry-preview');
  const send = document.getElementById('inquiry-send');
  if (!form || !result || !preview || !send) return;
  const en = form.dataset.lang === 'en';
  function invalidatePreview() {
    if (result.hidden) return;
    result.hidden = true;
    send.removeAttribute('href');
  }
  form.addEventListener('input', invalidatePreview);
  form.addEventListener('change', invalidatePreview);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const field = (name) => String(data.get(name) || '').trim() || (en ? 'To confirm' : 'รอยืนยัน');
    const product = en ? field('product') : form.elements.product.selectedOptions[0]?.textContent.trim() || field('product');
    const message = en
      ? ['Hello S.Y. Chemical, I would like to inquire about a product.',
         'Application: ' + field('application'),
         'Product: ' + product,
         'Quantity: ' + field('quantity'),
         'Delivery destination: ' + field('destination'),
         'Details / required documents: ' + field('details'),
         'Please confirm grade, specifications, availability and quotation.'].join('\n')
      : ['สวัสดีครับ S.Y. Chemical ผมต้องการสอบถามสินค้า',
         'ลักษณะงาน: ' + field('application'),
         'สินค้า: ' + product,
         'ปริมาณ: ' + field('quantity'),
         'พื้นที่จัดส่ง: ' + field('destination'),
         'รายละเอียด / เอกสารที่ต้องการ: ' + field('details'),
         'กรุณาช่วยยืนยันเกรด สเปก สินค้า และราคาเสนอครับ'].join('\n');
    preview.textContent = message;
    send.href = 'https://wa.me/8562059951727?text=' + encodeURIComponent(message);
    result.hidden = false;
    result.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  });
});

