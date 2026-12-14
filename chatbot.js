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

  var AVATAR = 'data:image/png;base64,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'; /* embedded, so chatbot.js works on its own */
  var CHAT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.5A8 8 0 1 1 21 12z"/></svg>';

  var LINK_INQUIRE = { t: 'Send an inquiry', h: CONTACT.form };
  var LINK_CALL = { t: 'Call ' + CONTACT.phone, h: CONTACT.tel };
  var LINK_MAIL = { t: 'Email ' + CONTACT.email, h: 'mailto:' + CONTACT.email };

  var KB = [
    { k: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'],
      a: 'Hello! I can answer general questions about Systech Lighting & Controls, Inc. and point you to the right team. What would you like to know?' },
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
      a: 'Systech Lighting & Controls, Inc. has served the Philippines for more than 18 years. You can read our story and milestones on the About page.',
      l: [{ t: 'About Systech', h: 'About.html' }] },
    { k: ['thanks', 'thank you', 'thank', 'salamat'],
      a: 'You are welcome! If you need anything else, just ask, or contact our team directly.' },
    { k: ['bye', 'goodbye'], a: 'Thank you for visiting Systech Lighting & Controls, Inc. Have a great day!' }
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
  var GREETING = 'Hi, I am Lumi, the virtual assistant of Systech Lighting & Controls, Inc. I can answer general questions about our company and services, and point you to the right team. I cannot give quotes, prices or technical advice.';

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
    '#scb-btn{position:fixed;right:18px;bottom:22px;z-index:9985;display:inline-flex;align-items:center;gap:10px;height:60px;padding:0 20px 0 6px;border:0;border-radius:99px;background:#0035fe;color:#fff;font:600 .95rem/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer;box-shadow:0 14px 30px -10px rgba(0,53,254,.6)}' +
    '#scb-btn svg{width:22px;height:22px}' +
    '.scb-face{display:grid;place-items:center;flex:none;width:48px;height:48px;border-radius:50%;background:#fff;overflow:hidden;box-shadow:0 0 0 2px rgba(255,255,255,.9)}' +
    '.scb-face img{display:block;width:100%;height:100%;object-fit:cover}' +
    '.scb-face svg{color:#0035fe}' +
    '#scb-btn:hover{background:#0a45ff}#scb-btn[aria-expanded=true]{display:none}' +
    '#scb-btn:focus-visible,#scb-panel button:focus-visible,#scb-panel input:focus-visible,#scb-panel a:focus-visible{outline:3px solid #f2b705;outline-offset:2px}' +
    '#scb-panel{position:fixed;right:18px;bottom:22px;z-index:9995;display:flex;flex-direction:column;width:min(440px,calc(100vw - 24px));height:min(780px,calc(100vh - 178px));height:min(780px,calc(100dvh - 178px));min-height:360px;border-radius:18px;overflow:hidden;background:#fff;color:#0b1240;border:1px solid rgba(11,18,64,.14);box-shadow:0 30px 70px -20px rgba(11,18,64,.45);font:400 .95rem/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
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
    'html.nv-m #scb-btn{bottom:calc(148px + env(safe-area-inset-bottom))}' +
    'html.nv-m #scb-panel{bottom:calc(14px + env(safe-area-inset-bottom));height:min(780px,calc(100vh - 112px));height:min(780px,calc(100dvh - 112px))}' +
    'html:not(.nv-m) #proTop{bottom:92px!important}' +
    '#scb-sug.scb-compact{flex-wrap:nowrap;overflow-x:auto;padding-bottom:8px;scrollbar-width:thin}#scb-sug.scb-compact button{flex:none;white-space:nowrap}' +
    '@media(max-width:560px){#scb-btn>span:not(.scb-face){display:none}#scb-btn{padding:0;width:60px;justify-content:center}#scb-panel,html.nv-m #scb-panel{left:10px;right:10px;width:auto;top:84px;bottom:calc(10px + env(safe-area-inset-bottom));height:auto;min-height:0}}' +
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

    var btn = el('button', { id: 'scb-btn', type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': 'scb-panel', 'aria-label': 'Chat with Lumi, the Systech assistant' });
    btn.appendChild(face()); btn.appendChild(el('span', null, 'Ask Lumi'));

    var panel = el('section', { id: 'scb-panel', role: 'dialog', 'aria-label': 'Lumi, the Systech assistant', hidden: '' });
    var head = el('header');
    var ht = el('div', { 'class': 'scb-hd' }); ht.appendChild(face());
    var htt = el('div'); htt.appendChild(el('b', { id: 'scb-title' }, 'Lumi')); htt.appendChild(el('span', null, 'Systech assistant \u00b7 general questions')); ht.appendChild(htt);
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
      addMsg(q, 'me'); sug.classList.add('scb-compact');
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
