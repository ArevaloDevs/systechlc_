/* =====================================================================
   Systech Assistant: small FAQ chatbot for the Systech website.

   HOW IT WORKS
   - Runs entirely in the visitor's browser. No server, no third-party
     service, nothing is sent or stored. Answers come only from the
     approved list (KB) below.
   - It answers general questions and routes business enquiries to the
     team. Anything it cannot answer gets the fallback reply.
   - It never gives quotations, prices, discounts, technical designs or
     engineering advice, stock or schedule confirmations, warranty or
     payment commitments, or promises (see RESTRICTED).

   HOW TO MAINTAIN
   - Edit CONTACT, KB, SUGGESTED, RESTRICTED_REPLY and FALLBACK_REPLY.
   - Each KB entry: k = keywords (lowercase), a = answer, l = links.
   - Add this file once per page:  <script src="chatbot.js" defer></script>
   ===================================================================== */
(function () {
  'use strict';
  if (window.__systechBot) return;
  window.__systechBot = true;

  /* ---------- approved company information ---------- */
  var CONTACT = {
    phone: '+632-8374-9938', tel: 'tel:+63283749938',
    email: 'sales@systechlc.com', form: 'CONTACT.html#av-apply'
  };

  var AVATAR = 'systech-bot-avatar.png'; /* keep this file next to the pages */
  var CHAT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.5A8 8 0 1 1 21 12z"/></svg>';

  var LINK_INQUIRE = { t: 'Send an inquiry', h: CONTACT.form };
  var LINK_CALL = { t: 'Call ' + CONTACT.phone, h: CONTACT.tel };
  var LINK_MAIL = { t: 'Email ' + CONTACT.email, h: 'mailto:' + CONTACT.email };

  var KB = [
    { k: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'],
      a: 'Hello! I can answer general questions about Systech and point you to the right team. What would you like to know?' },
    { k: ['what do you do', 'who are you', 'about', 'company', 'systech', 'services', 'service', 'offer', 'products', 'solutions'],
      a: 'Systech Lighting & Controls, Inc. plans, designs, supplies, installs and supports lighting, dimming, audio-visual and sound systems, and also offers solar power. We have served clients across the Philippines for more than 18 years.',
      l: [{ t: 'About Systech', h: 'About.html' }, { t: 'Lighting', h: 'Lightings.html' }, { t: 'Dimming', h: 'Dimmings.html' }, { t: 'Audio-Visual & Sound', h: 'Audiovisual.html' }] },
    { k: ['lighting', 'light', 'lights', 'architectural', 'stage lighting', 'facade'],
      a: 'Our lighting work covers architectural, landscape, facade and stage lighting. You can see the brands we supply on the Lighting page.',
      l: [{ t: 'Lighting page', h: 'Lightings.html' }] },
    { k: ['dimming', 'dimmer', 'lighting control', 'controls', 'guestroom', 'grms', 'automation'],
      a: 'We supply and install dimming and lighting control systems, including guestroom management for hotels. Details and brands are on the Dimming page.',
      l: [{ t: 'Dimming page', h: 'Dimmings.html' }] },
    { k: ['audio', 'visual', 'audio-visual', 'audiovisual', 'av', 'video wall', 'videowall', 'led wall', 'signage', 'display'],
      a: 'Our audio-visual work includes LED video walls, digital signage, displays and integrated presentation systems.',
      l: [{ t: 'Audio-Visual page', h: 'Audiovisual.html' }] },
    { k: ['sound', 'speaker', 'speakers', 'audio system', 'sound system', 'sound reinforcement', 'theater', 'theatre'],
      a: 'We install professional sound systems for theaters, ballrooms, resorts and live venues, using brands such as those under the Harman Group of Companies.',
      l: [{ t: 'Sound systems', h: 'Audiovisual.html' }] },
    { k: ['solar', 'solar power', 'panel', 'panels', 'inverter'],
      a: 'Systech also offers solar power solutions. See the Solar page for the brands we work with.',
      l: [{ t: 'Solar page', h: 'Solar.html' }] },
    { k: ['brand', 'brands', 'partner', 'partners', 'supplier', 'harman', 'jbl', 'crown'],
      a: 'We work with leading manufacturers for each discipline, such as the Harman Group of Companies for audio, and with local partners including Joint Venture Audio Visual Lighting Inc. and In Tune Pro Music Center.',
      l: [{ t: 'Our partners', h: 'Partners.html' }, { t: 'Audio-Visual brands', h: 'Audiovisual.html' }] },
    { k: ['project', 'projects', 'portfolio', 'work', 'completed', 'ccp', 'cultural center', 'nustar', 'west side', 'westside', 'hotel', 'hotels'],
      a: 'We have delivered projects across the Philippines, including the Cultural Center of the Philippines, NUSTAR Cebu Integrated Resort and West Side Resort Manila. You can browse them on the home page.',
      l: [{ t: 'See our projects', h: 'index.html#progress' }, { t: 'Completed projects', h: 'index.html#completed' }] },
    { k: ['office', 'offices', 'address', 'location', 'located', 'where', 'visit', 'find you', 'map'],
      a: 'Residential Office: 2 Scout Rallos corner Mother Ignacia Avenue, Quezon City 1103. Commercial Office: 144 Sumulong Highway, Mayamot, Antipolo City 1870.',
      l: [{ t: 'Offices and map', h: 'CONTACT.html#av-visit' }] },
    { k: ['contact', 'phone', 'call', 'number', 'email', 'mail', 'reach', 'talk to', 'speak', 'human', 'person', 'sales', 'team', 'expert'],
      a: 'You can reach our team by phone at ' + CONTACT.phone + ' or by email at ' + CONTACT.email + '. You can also send a message through the contact form and we will reply by email.',
      l: [LINK_INQUIRE, LINK_CALL, LINK_MAIL] },
    { k: ['inquiry', 'inquire', 'enquiry', 'enquire', 'request', 'interested', 'project inquiry', 'start a project', 'get started', 'appointment', 'meeting', 'consultation'],
      a: 'The best way to start is to send us a message with a few details about your space. Our team will reply by email.',
      l: [LINK_INQUIRE, LINK_CALL] },
    { k: ['career', 'careers', 'job', 'jobs', 'hiring', 'apply', 'application', 'vacancy', 'vacancies', 'resume', 'cv', 'work for you', 'join'],
      a: 'Our open roles are listed on the Careers page, and you can apply there. If no role fits you, send your details and choose "General application".',
      l: [{ t: 'Careers page', h: 'Career.html' }] },
    { k: ['support', 'after-sales', 'aftersales', 'after sales', 'repair', 'problem', 'issue', 'not working', 'broken', 'maintenance', 'service center'],
      a: 'For support after installation, use the Support link in the page footer, or contact our after-sales team through the contact form. Please include the product, project location and any model or serial number.',
      l: [LINK_INQUIRE, LINK_MAIL] },
    { k: ['news', 'blog', 'article', 'articles', 'update', 'updates', 'announcement'],
      a: 'You can read our latest news and guides on the News page.',
      l: [{ t: 'News', h: 'News.html' }] },
    { k: ['years', 'experience', 'founded', 'history', 'since', 'anniversary', 'how long have you', 'established'],
      a: 'Systech has served the Philippines for more than 18 years. You can read our story and milestones on the About page.',
      l: [{ t: 'About Systech', h: 'About.html' }] },
    { k: ['thanks', 'thank you', 'thank', 'salamat'],
      a: 'You are welcome! If you need anything else, just ask, or contact our team directly.' },
    { k: ['bye', 'goodbye'], a: 'Thank you for visiting Systech. Have a great day!' }
  ];

  var SUGGESTED = [
    'What do you do?',
    'Where are your offices?',
    'How can I contact the team?',
    'Show me your projects',
    'Are you hiring?',
    'I need after-sales support'
  ];

  /* Topics the assistant must NOT answer. It hands these to the team. */
  var RESTRICTED = [
    /\b(price|prices|pricing|cost|costs|how much|quote|quotation|quotations|estimate|budget|rate|rates|afford|cheap|cheaper|expensive)\b/i,
    /\b(discount|discounts|promo|promotion|sale|bundle|deal|installment|financing|payment|payments|pay|down ?payment|terms|invoice|billing)\b/i,
    /\b(warranty|warranties|guarantee|guaranteed|refund|return policy|replacement)\b/i,
    /\b(in stock|stock|stocks|available|availability|inventory|lead time|delivery date|deliver by|when can you|how soon|how long (to|will|does|would|until|for)|how many (days|weeks|months)|schedule|scheduled|deadline|turnaround|install by|ship)\b/i,
    /\b(design|designs|wiring|wire|schematic|layout|spec|specs|specification|specifications|recommend|recommendation|which (one|model|product|brand)|best (model|product|brand|system)|how many|what size|watt|wattage|lumen|lumens|load|compatible|compatibility|configure|configuration|programming|install it myself|troubleshoot|fix my)\b/i,
    /\b(guarantee|promise|commit|confirm my|reserve|book)\b/i
  ];
  var SENSITIVE = /\b(password|passcode|pin|otp|credit card|card number|cvv|bank account|account number|tin|sss|passport|social security)\b|\b\d{12,19}\b/i;

  var RESTRICTED_REPLY = {
    a: 'I cannot provide quotations, prices, discounts, availability or schedules, technical designs or engineering advice, or warranty and payment commitments. Our team can help with that. Send us a message about your project and we will reply by email.',
    l: [LINK_INQUIRE, LINK_CALL, LINK_MAIL]
  };
  var SENSITIVE_REPLY = {
    a: 'Please do not share passwords, ID numbers or payment details here. I do not need them, and this chat does not store anything. For anything specific to you, please contact our team directly.',
    l: [LINK_INQUIRE, LINK_CALL]
  };
  var FALLBACK_REPLY = {
    a: 'Sorry, I do not have an answer for that. Our team can help: send us a message, call us, or email us and we will get back to you.',
    l: [LINK_INQUIRE, LINK_CALL, LINK_MAIL]
  };
  var GREETING = 'Hi, I am the Systech assistant. I can answer general questions about our company and services, and point you to the right team. I cannot give quotes, prices or technical advice.';

  /* ---------- matching ---------- */
  function norm(s) { return ' ' + s.toLowerCase().replace(/[^a-z0-9\-\s]/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
  function answer(q) {
    if (SENSITIVE.test(q)) return SENSITIVE_REPLY;
    for (var i = 0; i < RESTRICTED.length; i++) if (RESTRICTED[i].test(q)) return RESTRICTED_REPLY;
    var n = norm(q), best = null, bestScore = 0;
    KB.forEach(function (e) {
      var score = 0;
      e.k.forEach(function (w) {
        if (n.indexOf(' ' + w + ' ') > -1 || (w.indexOf(' ') < 0 && w.length > 4 && n.indexOf(' ' + w) > -1)) score += w.indexOf(' ') > -1 ? 2 : 1;
      });
      if (score > bestScore) { bestScore = score; best = e; }
    });
    return best && bestScore > 0 ? best : FALLBACK_REPLY;
  }

  /* ---------- interface ---------- */
  var css = '' +
    '#scb-btn{position:fixed;right:18px;bottom:148px;z-index:9985;display:inline-flex;align-items:center;gap:10px;height:60px;padding:0 20px 0 6px;border:0;border-radius:99px;background:#0035fe;color:#fff;font:600 .95rem/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer;box-shadow:0 14px 30px -10px rgba(0,53,254,.6)}' +
    '#scb-btn svg{width:22px;height:22px}' +
    '.scb-face{display:grid;place-items:center;flex:none;width:48px;height:48px;border-radius:50%;background:#fff;overflow:hidden;box-shadow:0 0 0 2px rgba(255,255,255,.9)}' +
    '.scb-face img{display:block;width:100%;height:100%;object-fit:cover}' +
    '.scb-face svg{color:#0035fe}' +
    '#scb-btn:hover{background:#0a45ff}' +
    '#scb-btn:focus-visible,#scb-panel button:focus-visible,#scb-panel input:focus-visible,#scb-panel a:focus-visible{outline:3px solid #f2b705;outline-offset:2px}' +
    '#scb-panel{position:fixed;right:18px;bottom:218px;z-index:9986;display:flex;flex-direction:column;width:min(380px,calc(100vw - 24px));height:min(540px,calc(100vh - 240px));border-radius:18px;overflow:hidden;background:#fff;color:#0b1240;border:1px solid rgba(11,18,64,.14);box-shadow:0 30px 70px -20px rgba(11,18,64,.45);font:400 .95rem/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '#scb-panel[hidden]{display:none}' +
    '#scb-panel header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;background:#0b1240;color:#fff}' +
    '.scb-hd{display:flex;align-items:center;gap:12px;min-width:0}.scb-hd .scb-face{width:44px;height:44px}' +
    '#scb-panel header b{display:block;font-size:1rem}#scb-panel header span{display:block;font-size:.78rem;color:#dfe3f1}' +
    '#scb-x{display:grid;place-items:center;width:36px;height:36px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font-size:1.3rem;line-height:1;cursor:pointer}' +
    '#scb-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:#f6f8fd}' +
    '.scb-row{display:flex;align-items:flex-end;gap:8px;align-self:flex-start;max-width:94%}' +
    '.scb-row .scb-face{width:30px;height:30px;box-shadow:none;border:1px solid rgba(11,18,64,.14)}' +
    '.scb-m{max-width:88%;padding:10px 14px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}' +
    '.scb-row .scb-m{max-width:none}' +
    '.scb-bot{background:#fff;border:1px solid rgba(11,18,64,.12);color:#0b1240;border-bottom-left-radius:4px}' +
    '.scb-me{align-self:flex-end;background:#0035fe;color:#fff;border-bottom-right-radius:4px}' +
    '.scb-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
    '.scb-links a{display:inline-block;padding:7px 12px;border-radius:99px;border:1px solid #0035fe;color:#0035fe;background:#fff;font-weight:600;font-size:.84rem;text-decoration:none}' +
    '.scb-links a:hover{background:#0035fe;color:#fff}' +
    '#scb-sug{display:flex;flex-wrap:wrap;gap:8px;padding:10px 16px 0;background:#f6f8fd}' +
    '#scb-sug button{padding:7px 12px;border-radius:99px;border:1px solid rgba(11,18,64,.25);background:#fff;color:#0b1240;font:600 .82rem/1.2 inherit;font-family:inherit;cursor:pointer}' +
    '#scb-sug button:hover{border-color:#0035fe;color:#0035fe}' +
    '#scb-form{display:flex;gap:8px;padding:12px 16px;background:#f6f8fd;border-top:1px solid rgba(11,18,64,.1)}' +
    '#scb-in{flex:1;min-width:0;height:44px;padding:0 14px;border-radius:99px;border:1px solid rgba(11,18,64,.3);background:#fff;color:#0b1240;font:inherit;font-size:.95rem}' +
    '#scb-send{height:44px;padding:0 18px;border:0;border-radius:99px;background:#0035fe;color:#fff;font:600 .9rem/1 inherit;font-family:inherit;cursor:pointer}' +
    '#scb-note{margin:0;padding:8px 16px 12px;background:#f6f8fd;color:#2c3563;font-size:.74rem;line-height:1.45}' +
    'body.b.eh #scb-panel{background:#12162b;color:#f4f4f2;border-color:rgba(255,255,255,.16)}' +
    'body.b.eh #scb-log,body.b.eh #scb-sug,body.b.eh #scb-form,body.b.eh #scb-note{background:#12162b}' +
    'body.b.eh #scb-form{border-top-color:rgba(255,255,255,.14)}' +
    'body.b.eh .scb-bot{background:#181c31;border-color:rgba(255,255,255,.16);color:#f4f4f2}' +
    'body.b.eh .scb-links a{background:transparent;color:#f2b705;border-color:#f2b705}' +
    'body.b.eh .scb-links a:hover{background:#f2b705;color:#111}' +
    'body.b.eh #scb-sug button{background:transparent;color:#f4f4f2;border-color:rgba(255,255,255,.35)}' +
    'body.b.eh #scb-sug button:hover{border-color:#f2b705;color:#f2b705}' +
    'body.b.eh #scb-in{background:#181c31;color:#f4f4f2;border-color:rgba(255,255,255,.3)}' +
    'body.b.eh #scb-note{color:#dfe3f1}' +
    '@media(max-width:560px){#scb-btn>span:not(.scb-face){display:none}#scb-btn{padding:0;width:60px;justify-content:center}#scb-panel{right:12px;bottom:218px}}' +
    '@media(prefers-reduced-motion:no-preference){#scb-panel{animation:scbIn .25s ease-out}@keyframes scbIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}}';

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text) e.textContent = text;
    return e;
  }

  function face() {
    var f = el('span', { 'class': 'scb-face' });
    var im = el('img', { src: AVATAR, alt: '', width: '48', height: '48', decoding: 'async' });
    im.addEventListener('error', function () { f.innerHTML = CHAT_ICON; });
    f.appendChild(im);
    return f;
  }

  function build() {
    var st = el('style'); st.id = 'scb-css'; st.textContent = css; document.head.appendChild(st);

    var btn = el('button', { id: 'scb-btn', type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': 'scb-panel', 'aria-label': 'Chat with the Systech assistant' });
    btn.appendChild(face()); btn.appendChild(el('span', null, 'Ask Systech'));

    var panel = el('section', { id: 'scb-panel', role: 'dialog', 'aria-labelledby': 'scb-title', hidden: '' });
    var head = el('header');
    var ht = el('div', { 'class': 'scb-hd' }); ht.appendChild(face());
    var htt = el('div'); htt.appendChild(el('b', { id: 'scb-title' }, 'Systech assistant')); htt.appendChild(el('span', null, 'General questions and routing')); ht.appendChild(htt);
    var x = el('button', { id: 'scb-x', type: 'button', 'aria-label': 'Close chat' }, '×');
    head.appendChild(ht); head.appendChild(x);

    var log = el('div', { id: 'scb-log', role: 'log', 'aria-live': 'polite', 'aria-label': 'Conversation' });
    var sug = el('div', { id: 'scb-sug', role: 'group', 'aria-label': 'Suggested questions' });
    var form = el('form', { id: 'scb-form', autocomplete: 'off' });
    var inp = el('input', { id: 'scb-in', type: 'text', maxlength: '200', 'aria-label': 'Type your question', placeholder: 'Type your question' });
    var send = el('button', { id: 'scb-send', type: 'submit' }, 'Send');
    form.appendChild(inp); form.appendChild(send);
    var note = el('p', { id: 'scb-note' }, 'Automated assistant. It cannot give quotes, prices, technical advice or confirm stock, schedules, warranty or payment. Please do not share passwords, ID or payment details.');

    panel.appendChild(head); panel.appendChild(log); panel.appendChild(sug); panel.appendChild(form); panel.appendChild(note);
    document.body.appendChild(btn); document.body.appendChild(panel);

    function addMsg(text, who, links) {
      var m = el('div', { 'class': 'scb-m ' + (who === 'me' ? 'scb-me' : 'scb-bot') });
      var row = null;
      m.appendChild(document.createTextNode(text));
      if (links && links.length) {
        var box = el('div', { 'class': 'scb-links' });
        links.forEach(function (l) { box.appendChild(el('a', { href: l.h }, l.t)); });
        m.appendChild(box);
      }
      if (who === 'me') { log.appendChild(m); } else { row = el('div', { 'class': 'scb-row' }); row.appendChild(face()); row.appendChild(m); log.appendChild(row); }
      log.scrollTop = log.scrollHeight;
    }
    function ask(q) {
      q = (q || '').replace(/\s+/g, ' ').trim(); if (!q) return;
      addMsg(q, 'me');
      var r = answer(q);
      setTimeout(function () { addMsg(r.a, 'bot', r.l); }, 250);
    }

    SUGGESTED.forEach(function (q) {
      var b = el('button', { type: 'button' }, q);
      b.addEventListener('click', function () { ask(q); inp.focus(); });
      sug.appendChild(b);
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); var v = inp.value; inp.value = ''; ask(v); });

    var greeted = false;
    function open() {
      panel.hidden = false; btn.setAttribute('aria-expanded', 'true');
      if (!greeted) { addMsg(GREETING, 'bot'); greeted = true; }
      inp.focus();
    }
    function close() { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    btn.addEventListener('click', function () { panel.hidden ? open() : close(); });
    x.addEventListener('click', close);
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
