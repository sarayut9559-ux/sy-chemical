(function () {
  const root = document.getElementById('sy-assistant');
  if (!root) return;
  const en = root.dataset.lang === 'en';
  const copy = en ? {
    hello: 'Hello! I can answer basic questions about S.Y. Chemical. What would you like to know?',
    products: 'We list water treatment and industrial chemicals, including PAC, alum, chlorine products, polymers and other chemicals. View the product cards for the full list. Grade and availability require team confirmation.',
    areas: 'Our website lists service in Thailand and Lao PDR. Please tell us the delivery destination for a specific inquiry.',
    quote: 'For a useful quotation, please include the product, grade or concentration, quantity, packaging and delivery destination. Our team will confirm the specifications and price.',
    contact: 'You can contact S.Y. Chemical by phone, WhatsApp or email. The contact section has the current channels.',
    process: 'Start with the application and water conditions, then confirm the product grade and supporting documents with our team before ordering.',
    handoff: 'This needs a team review. Please leave your email below; the site will automatically send your question and this conversation to Sarayutchemical@gmail.com.',
    sending: 'Sending your question…',
    sent: 'Your question was sent to our team by email. They can reply to the address you supplied.',
    failed: 'The email could not be sent just now. Please try again or email Sarayutchemical@gmail.com directly.',
    offline: 'This downloaded preview cannot send email. The live site will use the secure email service after setup.',
    empty: 'Please type a question first.',
    consent: 'Please enter a valid email and agree to send your question.',
    error: 'Please try again in a moment.'
  } : {
    hello: 'สวัสดีครับ ผมช่วยตอบข้อมูลพื้นฐานของ S.Y. Chemical ได้ ต้องการทราบเรื่องใดครับ?',
    products: 'เรามีเคมีบำบัดน้ำและเคมีอุตสาหกรรม เช่น PAC สารส้ม สารกลุ่มคลอรีน พอลิเมอร์ และรายการอื่นในหน้าสินค้า ส่วนเกรดและสินค้าพร้อมส่งต้องให้ทีมงานยืนยันครับ',
    areas: 'เว็บไซต์ระบุพื้นที่บริการในประเทศไทยและ สปป.ลาว หากต้องการจัดส่ง โปรดแจ้งจังหวัดหรือแขวงปลายทางเพื่อให้ทีมงานตรวจสอบครับ',
    quote: 'เพื่อขอราคาให้ตรงงาน กรุณาระบุชื่อสินค้า เกรดหรือความเข้มข้น ปริมาณ บรรจุภัณฑ์ และสถานที่จัดส่ง ทีมงานจะตรวจสเปกและยืนยันราคาให้ครับ',
    contact: 'ติดต่อ S.Y. Chemical ได้ทางโทรศัพท์ WhatsApp หรืออีเมล ดูช่องทางทั้งหมดในส่วนติดต่อด้านล่างครับ',
    process: 'เริ่มจากลักษณะงานและสภาพน้ำ จากนั้นให้ทีมงานยืนยันเกรดสินค้าและเอกสารประกอบก่อนสั่งซื้อครับ',
    handoff: 'เรื่องนี้ต้องให้ทีมงานตรวจสอบครับ กรุณาใส่อีเมลติดต่อกลับ ระบบจะส่งคำถามและบทสนทนานี้ไปที่ Sarayutchemical@gmail.com อัตโนมัติ',
    sending: 'กำลังส่งคำถามทางอีเมล…',
    sent: 'ส่งคำถามให้ทีมงานทางอีเมลแล้วครับ ทีมงานสามารถตอบกลับตามอีเมลที่ให้ไว้',
    failed: 'ยังส่งอีเมลไม่สำเร็จ กรุณาลองใหม่หรือส่งตรงไปที่ Sarayutchemical@gmail.com ครับ',
    offline: 'ไฟล์ตัวอย่างที่ดาวน์โหลดมายังส่งอีเมลไม่ได้ ระบบส่งจริงจะทำงานหลังตั้งค่าบริการอีเมลบนเว็บ',
    empty: 'กรุณาพิมพ์คำถามก่อนครับ',
    consent: 'กรุณาใส่อีเมลที่ถูกต้องและยินยอมให้ส่งคำถามครับ',
    error: 'กรุณาลองใหม่อีกครั้งครับ'
  };
  const toggle = root.querySelector('.sy-chat-toggle');
  const panel = root.querySelector('.sy-chat-panel');
  const close = root.querySelector('.sy-chat-close');
  const messages = root.querySelector('.sy-chat-messages');
  const form = root.querySelector('.sy-chat-form');
  const question = root.querySelector('.sy-chat-question');
  const handoff = root.querySelector('.sy-chat-handoff');
  const email = root.querySelector('.sy-chat-email');
  const consent = root.querySelector('.sy-chat-consent');
  const status = root.querySelector('.sy-chat-status');
  const submitHandoff = root.querySelector('.sy-chat-handoff-submit');
  const transcript = [];
  let pendingQuestion = '';
  let requestId = '';

  function say(role, value) {
    const bubble = document.createElement('div');
    bubble.className = 'sy-chat-bubble ' + role;
    bubble.textContent = value;
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
    transcript.push({ role, text: value });
    if (transcript.length > 20) transcript.shift();
  }
  function answer(value) {
    const q = value.toLocaleLowerCase().trim();
    if (/มีสินค้าอะไรบ้าง|มีสารเคมีอะไรบ้าง|มีผลิตภัณฑ์อะไรบ้าง|what products do you offer|what chemicals do you offer/i.test(q)) return copy.products;
    if (/ขอราคาอย่างไร|ขอใบเสนอราคาอย่างไร|how do i request a quote|how to request a quote/i.test(q)) return copy.quote;
    if (/ราคา|บาท|stock|พร้อมส่ง|มีสินค้า|สต็อก|price|cost|quotation for|availability|lead time|ระยะเวลา|ขนส่ง|shipping|จัดส่ง.*เมื่อ|dose|dosage|ปริมาณใช้|อัตราใช้|ผสม|mix|ความเข้มข้น|concentration|เกรด|grade|coa|sds|msds|certificate|ใบรับรอง|เอกสาร|ความปลอดภัย|อันตราย|safety|hazard|นำเข้า|ส่งออก|import|export|ชำระ|payment/i.test(q)) return null;
    if (/สินค้า|สารเคมี|ผลิตภัณฑ์|product|chemical|pac|chlorine|สารส้ม|alum|polymer|พอลิเมอร์/i.test(q)) return copy.products;
    if (/พื้นที่|ประเทศ|จังหวัด|ลาว|ไทย|where|area|serve|thailand|laos|lao pdr/i.test(q)) return copy.areas;
    if (/ขอราคา|ใบเสนอราคา|สอบถามราคา|quote|rfq|inquiry/i.test(q)) return copy.quote;
    if (/ติดต่อ|โทร|อีเมล|ไลน์|contact|phone|email|whatsapp/i.test(q)) return copy.contact;
    if (/เริ่ม|เลือก|วิธีการ|ขั้นตอน|process|how to start|choose/i.test(q)) return copy.process;
    return null;
  }
  function open() {
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    if (!messages.children.length) say('bot', copy.hello);
    question.focus();
  }
  function shut() {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  }
  toggle.addEventListener('click', () => panel.hidden ? open() : shut());
  close.addEventListener('click', shut);
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) shut(); });
  root.querySelectorAll('[data-question]').forEach(button => button.addEventListener('click', () => {
    question.value = button.dataset.question;
    form.requestSubmit();
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = question.value.trim().slice(0, 2000);
    if (!value) { status.textContent = copy.empty; return; }
    status.textContent = '';
    say('user', value);
    question.value = '';
    const response = answer(value);
    if (response) {
      say('bot', response);
      handoff.hidden = true;
      pendingQuestion = '';
    } else {
      say('bot', copy.handoff);
      handoff.hidden = false;
      pendingQuestion = value;
      requestId = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random();
      email.focus();
    }
  });
  handoff.addEventListener('submit', async event => {
    event.preventDefault();
    if (!pendingQuestion || !email.validity.valid || !consent.checked) { status.textContent = copy.consent; return; }
    if (window.location.protocol === 'file:') { status.textContent = copy.offline; return; }
    submitHandoff.disabled = true;
    status.textContent = copy.sending;
    try {
      const response = await fetch('/api/escalate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.value.trim(),
          question: pendingQuestion,
          conversation: transcript.slice(-12),
          language: en ? 'en' : 'th',
          consent: true,
          website: root.querySelector('.sy-chat-honey').value,
          requestId
        })
      });
      if (!response.ok) throw new Error('send_failed');
      status.textContent = copy.sent;
      say('bot', copy.sent);
      handoff.hidden = true;
      pendingQuestion = '';
      email.value = '';
      consent.checked = false;
    } catch {
      status.textContent = copy.failed;
    } finally {
      submitHandoff.disabled = false;
    }
  });
})();