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
    handoff: 'This needs a team review. Enter your email and press Send; the website will submit your question and this conversation to our team.',
    unconfigured: 'Automatic email handoff is being set up. Please leave your reply address, then open an email draft to review and send yourself.',
    sending: 'Sending your question…',
    sent: 'Our email service accepted your inquiry for delivery. The team can reply to the address you supplied.',
    failed: 'The website could not confirm delivery. Please check for a reply before sending again. You can also open an email draft to review and send yourself:',
    offline: 'This downloaded preview cannot submit an inquiry. You can open an email draft, review it and send it yourself:',
    emailLink: 'Open email draft',
    manualButton: 'Prepare email draft ↗',
    shortened: '[This draft contains a shortened question. Please paste the full text before sending.]',
    privacy: 'Basic answers use the information on this site. If you choose email handoff, your address, question and chat history go to our team for a reply.',
    manualPrivacy: 'Basic answers use this site. Automatic email is not ready; a draft is prepared on your device and only sends if you open and send it yourself.',
    manualConsent: 'I agree to prepare an email draft with my reply address and question. I will review it before sending.',
    empty: 'Please type a question first.',
    more: 'Please add a little more detail so we can send a useful question to the team.',
    consent: 'Please enter a valid email and agree to send your question.',
    error: 'Please try again in a moment.'
  } : {
    hello: 'สวัสดีครับ ผมช่วยตอบข้อมูลพื้นฐานของ S.Y. Chemical ได้ ต้องการทราบเรื่องใดครับ?',
    products: 'เรามีเคมีบำบัดน้ำและเคมีอุตสาหกรรม เช่น PAC สารส้ม สารกลุ่มคลอรีน พอลิเมอร์ และรายการอื่นในหน้าสินค้า ส่วนเกรดและสินค้าพร้อมส่งต้องให้ทีมงานยืนยันครับ',
    areas: 'เว็บไซต์ระบุพื้นที่บริการในประเทศไทยและ สปป.ลาว หากต้องการจัดส่ง โปรดแจ้งจังหวัดหรือแขวงปลายทางเพื่อให้ทีมงานตรวจสอบครับ',
    quote: 'เพื่อขอราคาให้ตรงงาน กรุณาระบุชื่อสินค้า เกรดหรือความเข้มข้น ปริมาณ บรรจุภัณฑ์ และสถานที่จัดส่ง ทีมงานจะตรวจสเปกและยืนยันราคาให้ครับ',
    contact: 'ติดต่อ S.Y. Chemical ได้ทางโทรศัพท์ WhatsApp หรืออีเมล ดูช่องทางทั้งหมดในส่วนติดต่อด้านล่างครับ',
    process: 'เริ่มจากลักษณะงานและสภาพน้ำ จากนั้นให้ทีมงานยืนยันเกรดสินค้าและเอกสารประกอบก่อนสั่งซื้อครับ',
    handoff: 'เรื่องนี้ต้องให้ทีมงานตรวจสอบครับ กรุณากรอกอีเมลแล้วกดส่ง ระบบจะส่งคำถามและบทสนทนานี้ให้ทีมงาน',
    unconfigured: 'ระบบส่งอีเมลอัตโนมัติกำลังตั้งค่าอยู่ กรุณาใส่อีเมลติดต่อกลับ แล้วเปิดร่างอีเมลเพื่อตรวจสอบและกดส่งด้วยตนเองครับ',
    sending: 'กำลังส่งคำถามทางอีเมล…',
    sent: 'ระบบอีเมลรับคำถามเพื่อจัดส่งแล้วครับ ทีมงานสามารถตอบกลับตามอีเมลที่ให้ไว้',
    failed: 'เว็บไซต์ยังยืนยันการจัดส่งไม่ได้ กรุณาตรวจสอบการตอบกลับก่อนส่งซ้ำ หรือเปิดร่างอีเมลเพื่อตรวจสอบและส่งด้วยตนเอง:',
    offline: 'ไฟล์ตัวอย่างที่ดาวน์โหลดมายังส่งคำถามไม่ได้ คุณสามารถเปิดร่างอีเมล ตรวจสอบ แล้วกดส่งด้วยตนเองได้:',
    emailLink: 'เปิดร่างอีเมล',
    manualButton: 'เตรียมร่างอีเมล ↗',
    shortened: '[ร่างนี้ย่อคำถามไว้ กรุณาเติมข้อความฉบับเต็มก่อนส่ง]',
    privacy: 'คำตอบพื้นฐานอ้างอิงข้อมูลบนเว็บไซต์ หากเลือกส่งต่อทางอีเมล ทีมงานจะได้รับอีเมลของคุณ คำถาม และประวัติแชตเพื่อตอบกลับ',
    manualPrivacy: 'คำตอบพื้นฐานอ้างอิงข้อมูลบนเว็บไซต์ ระบบส่งอัตโนมัติยังไม่พร้อม ร่างอีเมลจะส่งได้ต่อเมื่อคุณเปิด ตรวจสอบ และกดส่งเอง',
    manualConsent: 'ยินยอมให้เตรียมร่างอีเมลที่มีอีเมลติดต่อกลับและคำถามของฉัน เพื่อให้ฉันตรวจสอบก่อนกดส่งเอง',
    empty: 'กรุณาพิมพ์คำถามก่อนครับ',
    more: 'กรุณาเพิ่มรายละเอียดอีกเล็กน้อย เพื่อให้ส่งคำถามที่ชัดเจนให้ทีมงานได้ครับ',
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
  const consentCopy = root.querySelector('.sy-chat-consent-copy');
  const automaticButton = submitHandoff.textContent;
  const automaticConsent = consentCopy?.textContent;
  const privacyNote = root.querySelector('.sy-chat-note');
  if (privacyNote) privacyNote.textContent = copy.privacy;
  const transcript = [];
  let pendingQuestion = '';
  let requestId = '';
  let canSend = window.location.protocol === 'file:' ? false : null;

  function setAvailability(available) {
    canSend = available;
    submitHandoff.textContent = available ? automaticButton : copy.manualButton;
    if (consentCopy) consentCopy.textContent = available ? automaticConsent : copy.manualConsent;
    if (privacyNote) privacyNote.textContent = available ? copy.privacy : copy.manualPrivacy;
  }
  if (canSend === false) setAvailability(false);

  if (canSend === null) {
    fetch('/api/escalate', { method: 'GET' })
      .then(response => response.ok ? response.json() : { available: false })
      .then(data => { setAvailability(data.available === true); })
      .catch(() => { setAvailability(false); });
  }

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
    const q = value.toLocaleLowerCase().trim().replace(/[?!.ฯ。]+$/g, '').trim();
    // Only an entire FAQ question can bypass the handoff rules. A mixed inquiry
    // such as “what products do you offer and what is the price?” needs a person.
    if (/^(มีสินค้าอะไรบ้าง|มีสารเคมีอะไรบ้าง|มีผลิตภัณฑ์อะไรบ้าง|what products do you offer|what chemicals do you offer)(ครับ|คะ|ค่ะ)?$/i.test(q)) return copy.products;
    if (/^(ขอราคาอย่างไร|ขอใบเสนอราคาอย่างไร|how do i request a quote|how to request a quote)(ครับ|คะ|ค่ะ)?$/i.test(q)) return copy.quote;
    if (/ราคา|บาท|stock|พร้อมส่ง|มีสินค้า|สต็อก|price|cost|quotation for|availability|lead time|ระยะเวลา|ขนส่ง|shipping|จัดส่ง.*เมื่อ|dose|dosage|ปริมาณใช้|อัตราใช้|ผสม|mix|ความเข้มข้น|concentration|เกรด|grade|coa|sds|msds|certificate|ใบรับรอง|เอกสาร|ความปลอดภัย|อันตราย|safety|hazard|นำเข้า|ส่งออก|import|export|ชำระ|payment|แนะนำ|เหมาะ|ใช้ตัวไหน|เลือกตัวไหน|สเปก|specification|recommend|suitable|which chemical/i.test(q)) return null;
    if (/\b(pac|tcca|stpp|stmp|cpam|apam|edta|hcl|naoh|alum|chlorine)\b|สารส้ม|พอลิเมอร์|โซดาไฟ|กรดเกลือ/i.test(q)) return null;
    if (/สินค้า|สารเคมี|ผลิตภัณฑ์|product|chemical/i.test(q)) return copy.products;
    if (/พื้นที่|ประเทศ|จังหวัด|ลาว|ไทย|where|area|serve|thailand|laos|lao pdr/i.test(q)) return copy.areas;
    if (/ขอราคา|ใบเสนอราคา|สอบถามราคา|quote|rfq|inquiry/i.test(q)) return copy.quote;
    if (/ติดต่อ|โทร|อีเมล|ไลน์|contact|phone|email|whatsapp/i.test(q)) return copy.contact;
    if (/เริ่ม|เลือก|วิธีการ|ขั้นตอน|process|how to start|choose/i.test(q)) return copy.process;
    return null;
  }
  function newRequestId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    return 'req-' + Date.now().toString(36) + '-' + (Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).slice(0, 24).padEnd(16, '0');
  }
  function showEmailFallback(message, replyEmail, inquiry) {
    const shortQuestion = inquiry.slice(0, 500);
    const draft = 'Reply email: ' + replyEmail + '\n\nQuestion:\n' + shortQuestion +
      (inquiry.length > 500 ? '\n\n' + copy.shortened : '');
    const link = document.createElement('a');
    link.href = 'mailto:Sarayutchemical@gmail.com?subject=' + encodeURIComponent('S.Y. Chemical website inquiry') + '&body=' + encodeURIComponent(draft);
    link.textContent = copy.emailLink;
    link.style.textDecoration = 'underline';
    link.style.fontWeight = '800';
    status.textContent = message + ' ';
    status.appendChild(link);
  }
  function inquiryPayload(replyEmail, inquiry, id) {
    // The latest user question is already in `question`; the handoff prompt is
    // not useful context. Keep older chat within the API's 12 KB body limit.
    const payload = {
      email: replyEmail, question: inquiry,
      conversation: transcript.slice(0, -2).slice(-12),
      language: en ? 'en' : 'th', consent: true,
      website: root.querySelector('.sy-chat-honey').value,
      requestId: id
    };
    while (payload.conversation.length && new TextEncoder().encode(JSON.stringify(payload)).length > 11500) {
      payload.conversation.shift();
    }
    return payload;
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
    if (value.length < 4) { say('bot', copy.more); return; }
    const response = answer(value);
    if (response) {
      say('bot', response);
      handoff.hidden = true;
      pendingQuestion = '';
    } else {
      say('bot', canSend === false ? copy.unconfigured : copy.handoff);
      handoff.hidden = false;
      pendingQuestion = value;
      requestId = newRequestId();
      email.focus();
    }
  });
  handoff.addEventListener('submit', async event => {
    event.preventDefault();
    if (!pendingQuestion || !email.validity.valid || !consent.checked) { status.textContent = copy.consent; return; }
    const replyEmail = email.value.trim();
    const inquiry = pendingQuestion;
    const id = requestId;
    if (window.location.protocol === 'file:') { showEmailFallback(copy.offline, replyEmail, inquiry); return; }
    if (canSend === false) { showEmailFallback(copy.unconfigured, replyEmail, inquiry); return; }
    submitHandoff.disabled = true;
    status.textContent = copy.sending;
    try {
      const response = await fetch('/api/escalate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inquiryPayload(replyEmail, inquiry, id))
      });
      if (!response.ok) throw new Error('send_failed');
      status.textContent = copy.sent;
      say('bot', copy.sent);
      if (requestId === id) {
        handoff.hidden = true;
        pendingQuestion = '';
        email.value = '';
        consent.checked = false;
      }
    } catch {
      showEmailFallback(copy.failed, replyEmail, inquiry);
    } finally {
      submitHandoff.disabled = false;
    }
  });
})();
