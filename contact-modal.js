/* ==========================================================================
   Systech — "Talk to an expert" pop-up message form
   --------------------------------------------------------------------------
   Opens when a visitor clicks any link that has the attribute  data-contact-modal
   or whose text is "Talk to Expert" / "Talk to our experts".
   (On CONTACT.html it stays out of the way: that page already has the full form.)

   HOW TO USE ON A PAGE
     1. Put this file next to your pages.
     2. Add  <script src="contact-modal.js" defer></script>  before </body>.
     3. Any link:  <a href="CONTACT.html" data-contact-modal data-contact-topic="expert">Talk to Expert</a>
        data-contact-topic can be: expert (default), services, support.
        If JavaScript is off, the link simply goes to CONTACT.html.

   FROM CODE:  window.openContactModal({ topic: 'services' })
   ========================================================================== */
(function () {
  'use strict';
  if (/(^|\/)contact\.html$/i.test(location.pathname)) return;

  /* ---------------- EDIT HERE (same values as the form on index.html) ---------------- */
  var CONTACT_EMAIL = window.CONTACT_EMAIL || 'sales@systechlc.com';   /* shown if sending fails */
  var EMAILJS_PUBLIC_KEY = 'gQ2T9LAubWGQijBsb';
  var EMAILJS_SERVICE_ID = 'default_service';
  var EMAILJS_TEMPLATE_ID = 'template_rkx63r6';
  var EMAILJS_SRC = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';
  var DEFAULT_CC = {
    sales: 'sales@systechlc.com,mjarevalo2002@gmail.com',
    aftersales: 'aftersales@systechlc.com,mjarevalo2002@gmail.com'
  };
  /* ----------------------------------------------------------------------------------- */

  var TOPICS = {
    expert:   { label: 'Talk to an expert',            chip: 'Talk to an expert',   icon: '💬',         cc: 'sales',      hint: 'What would you like to discuss? Add your preferred schedule for a call.' },
    services: { label: 'Inquiry for services',         chip: 'Services inquiry',    icon: '🛠️',   cc: 'sales',      hint: 'Tell us about your project: location, type of space and what you need.' },
    support:  { label: 'Ask for support (after-sales)', chip: 'After-sales support', icon: '🎧',         cc: 'aftersales', hint: 'Describe the issue. Please include the product, the project location and any model or serial number.' }
  };
  var ORDER = ['expert', 'services', 'support'];

  var P = {
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    mail: '<path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M3 7l9 6 9-6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-12.2 7.5L3 21l2-5.6A8.4 8.4 0 1 1 21 11.5z"/>',
    head: '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><path d="M3 14h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2v-3z"/><path d="M21 14h-3a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h1a2 2 0 0 0 2-2v-3z"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
  };
  function ic(n, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + P[n] + '</svg>';
  }
  var CHIP_IC = { expert: 'chat', services: 'bulb', support: 'head' };

  /* ---------------- styles ---------------- */
  var CSS = [
    '.cmx-root{position:fixed;inset:0;z-index:200000;display:none;align-items:center;justify-content:center;padding:clamp(10px,3vw,32px);box-sizing:border-box}',
    '.cmx-root.is-open{display:flex}',
    '.cmx-back{position:absolute;inset:0;background:rgba(5,9,32,.64);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);opacity:0;transition:opacity .3s ease}',
    '.cmx-root.is-show .cmx-back{opacity:1}',
    '.cmx-dialog{position:relative;display:flex;flex-direction:column;width:min(660px,100%);max-height:min(94vh,880px);overflow:hidden;border-radius:26px;background:#fff;color:#0b1020;box-shadow:0 50px 110px -34px rgba(5,9,32,.7),0 0 0 1px rgba(44,53,99,.08);opacity:0;transform:translateY(22px) scale(.97);transition:opacity .3s ease,transform .38s cubic-bezier(.2,.8,.2,1);outline:none}',
    '.cmx-root.is-show .cmx-dialog{opacity:1;transform:none}',
    '.cmx-head{position:relative;isolation:isolate;flex:none;padding:30px 76px 26px 34px;color:#fff;background:linear-gradient(165deg,#0a1240 0%,#050920 70%);overflow:hidden}',
    '.cmx-head::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(60% 90% at 100% 0%,rgba(78,107,255,.55),transparent 70%),radial-gradient(50% 70% at 0% 100%,rgba(0,207,255,.2),transparent 70%)}',
    '.cmx-eye{display:block;margin:0 0 8px;font-size:.72rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#8fa3ff}',
    '.cmx-head h2{margin:0 0 6px!important;width:auto!important;text-align:left!important;font-size:clamp(1.4rem,3.4vw,1.75rem)!important;font-weight:700;line-height:1.2!important;letter-spacing:-.01em;color:#fff!important}',
    '.cmx-head p{margin:0!important;max-width:none!important;text-align:left!important;font-size:.95rem;line-height:1.55;color:rgba(255,255,255,.76)!important}',
    '.cmx-x{position:absolute;z-index:3;top:18px;right:18px;display:grid;place-items:center;width:42px;height:42px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:#fff;cursor:pointer;transition:background .25s,border-color .25s,transform .35s}',
    '.cmx-x svg{width:20px;height:20px}',
    '.cmx-x:hover{background:#0035fe;border-color:#0035fe;transform:rotate(90deg)}',
    '.cmx-x:focus-visible,.cmx-chip:focus-visible,.cmx-send:focus-visible,.cmx-ok-btn:focus-visible{outline:2px solid #4e6bff;outline-offset:3px}',
    '.cmx-body{flex:1 1 auto;min-height:0;overflow:auto;padding:26px 34px 32px;-webkit-overflow-scrolling:touch}',
    '.cmx-form{display:flex;flex-direction:column;gap:18px;margin:0}',
    '.cmx-row{display:grid;grid-template-columns:1fr 1fr;gap:18px}',
    '.cmx-f{min-width:0}',
    '.cmx-lab{display:block;margin:0 0 8px;font-size:.86rem;font-weight:600;line-height:1.3;color:#2c3563}',
    '.cmx-lab i{font-style:normal;color:#d92d20}',
    '.cmx-fw{position:relative}',
    '.cmx-fi{position:absolute;left:16px;top:26px;width:18px;height:18px;transform:translateY(-50%);color:#8a90ab;pointer-events:none;transition:color .25s}',
    '.cmx-fw:focus-within .cmx-fi{color:#0035fe}',
    '.cmx-in{display:block;width:100%;height:52px;box-sizing:border-box;margin:0;padding:0 16px 0 46px;border-radius:14px;border:1px solid rgba(44,53,99,.16);background:#f6f8ff;color:#0b1020;font:inherit;font-size:.98rem;line-height:1.4;box-shadow:none;-webkit-appearance:none;appearance:none;transition:border-color .25s,box-shadow .25s,background-color .25s}',
    '.cmx-in::placeholder{color:#9aa1bd;opacity:1}',
    '.cmx-in:hover{border-color:rgba(0,53,254,.38)}',
    '.cmx-in:focus{outline:none;background:#fff;border-color:#0035fe;box-shadow:0 0 0 4px rgba(0,53,254,.14)}',
    '.cmx-ta{height:auto;min-height:130px;padding:14px 16px;resize:vertical}',
    '.cmx-tried .cmx-in:invalid{border-color:#d92d20;background:rgba(217,45,32,.04)}',
    '.cmx-topics{display:flex;flex-wrap:wrap;gap:10px}',
    '.cmx-chip{display:inline-flex;align-items:center;gap:9px;height:44px;padding:0 15px;border-radius:12px;border:1px solid rgba(44,53,99,.16);background:#f6f8ff;color:#2c3563;font:inherit;font-size:.88rem;font-weight:600;line-height:1;cursor:pointer;transition:background-color .25s,border-color .25s,color .25s,box-shadow .25s}',
    '.cmx-chip svg{flex:none;width:17px;height:17px}',
    '.cmx-chip:hover{border-color:rgba(0,53,254,.4);color:#0035fe}',
    '.cmx-chip[aria-checked="true"],.cmx-chip[aria-checked="true"]:hover{background:linear-gradient(135deg,#0035fe,#4e6bff);border-color:transparent;color:#fff;box-shadow:0 12px 24px -14px rgba(0,53,254,.9)}',
    '.cmx-foot{display:flex;align-items:center;flex-wrap:wrap;gap:14px 22px;margin-top:2px}',
    '.cmx-send{position:relative;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;gap:12px;height:54px;padding:0 30px;border:0;border-radius:999px;background:linear-gradient(135deg,#0035fe,#4e6bff);color:#fff;font:inherit;font-size:.8rem;font-weight:700;letter-spacing:.13em;text-transform:uppercase;cursor:pointer;box-shadow:0 16px 30px -16px rgba(0,53,254,.85);transition:transform .3s,box-shadow .3s}',
    '.cmx-send svg{flex:none;width:18px;height:18px;transition:transform .35s}',
    '.cmx-send:hover{transform:translateY(-2px);box-shadow:0 20px 34px -14px rgba(0,53,254,.9)}',
    '.cmx-send:hover svg{transform:translate(3px,-3px)}',
    '.cmx-send:active{transform:scale(.97)}',
    '.cmx-send:disabled{opacity:.7;cursor:progress;transform:none}',
    '.cmx-send:disabled svg{transform:none}',
    '.cmx-note{display:flex;align-items:center;gap:8px;margin:0!important;font-size:.85rem;line-height:1.4;color:#5a6286}',
    '.cmx-note svg{flex:none;width:17px;height:17px;color:#0035fe}',
    '.cmx-status{margin:0;font-size:.92rem;font-weight:600;line-height:1.5}',
    '.cmx-status:empty{display:none}',
    '.cmx-status.err{display:flex;align-items:flex-start;gap:10px;padding:13px 16px;border-radius:14px;background:rgba(217,45,32,.07);border:1px solid rgba(217,45,32,.3);color:#b42318}',
    '.cmx-status.err::before{content:"!";flex:none;display:grid;place-items:center;width:20px;height:20px;margin-top:1px;border-radius:50%;background:#d92d20;color:#fff;font-size:.74rem;font-weight:800;line-height:1}',
    '.cmx-done{display:flex;flex-direction:column;align-items:center;text-align:center;padding:26px 6px 6px}',
    '.cmx-done[hidden],.cmx-form[hidden]{display:none}',
    '.cmx-ok{display:grid;place-items:center;width:68px;height:68px;margin-bottom:18px;border-radius:50%;background:rgba(15,138,75,.12);color:#0f8a4b;box-shadow:0 0 0 10px rgba(15,138,75,.06)}',
    '.cmx-ok svg{width:34px;height:34px;stroke-width:2.2}',
    '.cmx-done h3{margin:0 0 8px!important;width:auto!important;font-size:1.45rem!important;font-weight:700;line-height:1.2!important;color:#0b1020!important}',
    '.cmx-done p{margin:0 0 22px!important;max-width:380px!important;font-size:.98rem;line-height:1.6;color:#2c3563!important;overflow-wrap:anywhere}',
    '.cmx-ok-btn{display:inline-flex;align-items:center;justify-content:center;height:50px;padding:0 34px;border:1.5px solid rgba(0,53,254,.4);border-radius:999px;background:transparent;color:#0035fe;font:inherit;font-size:.8rem;font-weight:700;letter-spacing:.13em;text-transform:uppercase;cursor:pointer;transition:background .25s,color .25s}',
    '.cmx-ok-btn:hover{background:#0035fe;color:#fff}',
    /* dark mode */
    'body.b.eh .cmx-dialog{background:#161a30;color:#fff;box-shadow:0 50px 110px -30px rgba(0,0,0,.85),0 0 0 1px rgba(255,255,255,.09)}',
    'body.b.eh .cmx-head{background:linear-gradient(165deg,#0d1750 0%,#070b27 70%);border-bottom:1px solid rgba(255,255,255,.07)}',
    'body.b.eh .cmx-lab{color:#dfe3f1}',
    'body.b.eh .cmx-lab i{color:#ff6b61}',
    'body.b.eh .cmx-fi{color:#8a93b8}',
    'body.b.eh .cmx-fw:focus-within .cmx-fi,body.b.eh .cmx-note svg{color:#8fa3ff}',
    'body.b.eh .cmx-in{background:rgba(255,255,255,.045);border-color:rgba(255,255,255,.13);color:#fff}',
    'body.b.eh .cmx-in::placeholder{color:#7f88ad}',
    'body.b.eh .cmx-in:hover{border-color:rgba(143,163,255,.5)}',
    'body.b.eh .cmx-in:focus{background:rgba(255,255,255,.07);border-color:#4e6bff;box-shadow:0 0 0 4px rgba(78,107,255,.22)}',
    'body.b.eh .cmx-tried .cmx-in:invalid{border-color:#ff6b61;background:rgba(255,107,97,.07)}',
    'body.b.eh .cmx-chip{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.13);color:#dfe3f1}',
    'body.b.eh .cmx-chip:hover{border-color:rgba(143,163,255,.55);color:#fff}',
    'body.b.eh .cmx-chip[aria-checked="true"],body.b.eh .cmx-chip[aria-checked="true"]:hover{background:linear-gradient(135deg,#0035fe,#4e6bff);border-color:transparent;color:#fff}',
    'body.b.eh .cmx-note{color:#aab1d0}',
    'body.b.eh .cmx-status.err{background:rgba(255,107,97,.1);border-color:rgba(255,107,97,.35);color:#ffa39b}',
    'body.b.eh .cmx-ok{background:rgba(52,211,130,.14);color:#7be6ad;box-shadow:0 0 0 10px rgba(52,211,130,.06)}',
    'body.b.eh .cmx-done h3{color:#fff!important}',
    'body.b.eh .cmx-done p{color:#dfe3f1!important}',
    'body.b.eh .cmx-ok-btn{color:#8fa3ff;border-color:rgba(143,163,255,.5)}',
    'body.b.eh .cmx-ok-btn:hover{background:#0035fe;border-color:#0035fe;color:#fff}',
    /* small screens */
    '@media(max-width:560px){',
    '.cmx-dialog{border-radius:20px;max-height:96vh}',
    '.cmx-head{padding:24px 70px 20px 22px}',
    '.cmx-x{top:14px;right:14px}',
    '.cmx-body{padding:20px 22px 26px}',
    '.cmx-row{grid-template-columns:1fr}',
    '.cmx-send{width:100%}',
    '.cmx-topics{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
    '.cmx-chip{height:44px;padding:0 10px;font-size:.8rem;gap:6px;justify-content:flex-start;white-space:nowrap;text-align:left}',
    '.cmx-chip:last-child{grid-column:1/-1}',
    '}',
    '@media(prefers-reduced-motion:reduce){.cmx-back,.cmx-dialog,.cmx-x,.cmx-send,.cmx-send svg{transition:none}}',
    'html.cmx-lock{overflow:hidden!important}'
  ].join('\n');

  /* ---------------- state ---------------- */
  var root, dlg, form, doneBox, statusEl, sendBtn, sendTxt, chips = [], topicKey = 'expert';
  var opener = null, closeTimer = null, emailjsReady = false, built = false, padWas = '';

  function $(sel, ctx) { return (ctx || root).querySelector(sel); }

  function field(label, icon, input, req) {
    return '<div class="cmx-f"><label class="cmx-lab" for="' + input.id + '">' + label + (req ? ' <i aria-hidden="true">*</i>' : '') + '</label>' +
      '<div class="cmx-fw">' + (icon ? ic(icon, 'cmx-fi') : '') + input.html + '</div></div>';
  }

  function build() {
    if (built) return;
    built = true;
    var st = document.createElement('style');
    st.id = 'cmx-css';
    st.textContent = CSS;
    document.head.appendChild(st);

    var chipsHtml = ORDER.map(function (k) {
      return '<button type="button" class="cmx-chip" role="radio" aria-checked="false" data-v="' + k + '">' + ic(CHIP_IC[k]) + '<span>' + TOPICS[k].chip + '</span></button>';
    }).join('');

    root = document.createElement('div');
    root.className = 'cmx-root';
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML =
      '<div class="cmx-back" data-cmx-close></div>' +
      '<div class="cmx-dialog" role="dialog" aria-modal="true" aria-labelledby="cmxTitle" tabindex="-1">' +
        '<button type="button" class="cmx-x" data-cmx-close aria-label="Close message form">' + ic('x') + '</button>' +
        '<header class="cmx-head"><span class="cmx-eye">Talk to an expert</span><h2 id="cmxTitle">Send us a message</h2>' +
          '<p>Tell us about your space and our team will help you light and sound it right.</p></header>' +
        '<div class="cmx-body">' +
          '<form class="cmx-form" novalidate>' +
            '<div class="cmx-f"><span class="cmx-lab" id="cmxTopicLab">How can we help you?</span><div class="cmx-topics" role="radiogroup" aria-labelledby="cmxTopicLab">' + chipsHtml + '</div></div>' +
            '<div class="cmx-row">' +
              field('First name', 'user', { id: 'cmxF', html: '<input class="cmx-in" type="text" id="cmxF" name="first_name" placeholder="First name" autocomplete="given-name" required>' }, true) +
              field('Last name', 'user', { id: 'cmxL', html: '<input class="cmx-in" type="text" id="cmxL" name="last_name" placeholder="Last name" autocomplete="family-name">' }) +
            '</div>' +
            '<div class="cmx-row">' +
              field('Email address', 'mail', { id: 'cmxE', html: '<input class="cmx-in" type="email" id="cmxE" name="email" placeholder="you@company.com" autocomplete="email" required>' }, true) +
              field('Phone number', 'phone', { id: 'cmxP', html: '<input class="cmx-in" type="tel" id="cmxP" name="phone" placeholder="+63 900 000 0000" autocomplete="tel">' }) +
            '</div>' +
            '<div class="cmx-f"><label class="cmx-lab" for="cmxM">Message <i aria-hidden="true">*</i></label><div class="cmx-fw"><textarea class="cmx-in cmx-ta" id="cmxM" name="message" rows="5" placeholder="Tell us about your project" required></textarea></div></div>' +
            '<div class="cmx-foot"><button type="submit" class="cmx-send"><span class="cmx-send-t">Send Message</span>' + ic('send') + '</button>' +
              '<p class="cmx-note">' + ic('clock') + '<span>Our team will reply to the email you provide.</span></p></div>' +
            '<p class="cmx-status" role="status" aria-live="polite"></p>' +
          '</form>' +
          '<div class="cmx-done" hidden><span class="cmx-ok">' + ic('check') + '</span><h3>Message sent</h3><p class="cmx-done-t"></p>' +
            '<button type="button" class="cmx-ok-btn" data-cmx-close>Close</button></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);

    dlg = $('.cmx-dialog');
    form = $('.cmx-form');
    doneBox = $('.cmx-done');
    statusEl = $('.cmx-status');
    sendBtn = $('.cmx-send');
    sendTxt = $('.cmx-send-t');
    chips = [].slice.call(root.querySelectorAll('.cmx-chip'));

    /* close: backdrop, X button, Close button */
    root.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-cmx-close]') : null;
      if (t) close();
    });
    /* keyboard: Esc closes, Tab stays inside */
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
      if (e.key === 'Tab') trap(e);
    });

    /* topic chips */
    chips.forEach(function (c, i) {
      c.addEventListener('click', function () { setTopic(c.getAttribute('data-v')); });
      c.addEventListener('keydown', function (e) {
        var n = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % chips.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + chips.length) % chips.length;
        if (n > -1) { e.preventDefault(); setTopic(chips[n].getAttribute('data-v')); chips[n].focus(); }
      });
    });

    form.addEventListener('submit', submit);
  }

  function setTopic(k) {
    if (!TOPICS[k]) k = 'expert';
    topicKey = k;
    chips.forEach(function (c) {
      var on = c.getAttribute('data-v') === k;
      c.setAttribute('aria-checked', on ? 'true' : 'false');
      c.tabIndex = on ? 0 : -1;
    });
    var m = $('#cmxM');
    if (m) m.placeholder = TOPICS[k].hint;
  }

  function say(kind, text) {
    statusEl.className = 'cmx-status' + (kind ? ' ' + kind : '');
    statusEl.textContent = text || '';
  }

  /* ---------------- sending (EmailJS) ---------------- */
  function ensureEmailJS(cb) {
    if (window.emailjs) { cb(null); return; }
    var s = document.createElement('script');
    s.src = EMAILJS_SRC;
    s.onload = function () { cb(null); };
    s.onerror = function () { cb(new Error('load')); };
    document.head.appendChild(s);
  }
  function ccFor(t) {
    var map = window.SYSTECH_CC || {}, key = t && t.cc, re = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    var pick = [map[key], DEFAULT_CC[key]];
    for (var i = 0; i < pick.length; i++) {
      var list = String(pick[i] || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
      if (list.length && list.every(function (x) { return re.test(x) && x.indexOf('yourdomain') < 0; })) return list.join(',');
    }
    return CONTACT_EMAIL;
  }
  function sendMail(params) {
    return new Promise(function (resolve, reject) {
      ensureEmailJS(function (err) {
        if (err || !window.emailjs) { reject({ text: 'mail service not loaded' }); return; }
        if (!emailjsReady) { window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY }); emailjsReady = true; }
        window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, params).then(resolve, function (e1) {
          console.error('EmailJS first attempt failed:', e1);
          if (params.cc_email && params.cc_email !== CONTACT_EMAIL) {
            var p2 = {}; for (var k in params) p2[k] = params[k]; p2.cc_email = CONTACT_EMAIL;
            window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, p2).then(resolve, reject);
          } else reject(e1);
        });
      });
    });
  }

  function submit(e) {
    e.preventDefault();
    if (sendBtn.disabled) return;
    var v = function (id) { return ($(id).value || '').trim(); };
    var first = v('#cmxF'), last = v('#cmxL'), email = v('#cmxE'), phone = v('#cmxP'), message = v('#cmxM');
    var topic = TOPICS[topicKey] || TOPICS.expert;
    if (!first || !message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      form.classList.add('cmx-tried');
      say('err', 'Please add your first name, a valid email and a short message.');
      var bad = form.querySelector('.cmx-in:invalid');
      if (bad) bad.focus();
      return;
    }
    var params = {
      name: (first + ' ' + last).trim(),
      first_name: first,
      last_name: last,
      email: email,
      phone: phone || '-',
      country: '-',
      topic: topic.label,
      topic_icon: topic.icon,
      role: '-',
      link: '-',
      time: new Date().toLocaleString('en-PH', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Manila', timeZoneName: 'short' }),
      message: message,
      cc_email: ccFor(topic)
    };
    var label = sendTxt.textContent;
    sendBtn.disabled = true;
    sendTxt.textContent = 'Sending...';
    say('', '');
    sendMail(params).then(function () {
      form.reset();
      form.classList.remove('cmx-tried');
      setTopic('expert');
      $('.cmx-done-t').textContent = 'Thank you! We will reply to ' + email + '.';
      form.hidden = true;
      doneBox.hidden = false;
      var b = $('.cmx-ok-btn'); if (b) b.focus();
    }, function (err) {
      console.error('EmailJS error:', err);
      say('err', 'Sorry, we could not send your message' + (err && err.text ? ' (' + err.text + ')' : '') + '. Please try again, or write to ' + CONTACT_EMAIL + '.');
    }).then(function () {
      sendBtn.disabled = false;
      sendTxt.textContent = label;
    });
  }

  /* ---------------- open / close ---------------- */
  function focusables() {
    return [].slice.call(root.querySelectorAll('button,[href],input,select,textarea,[tabindex]')).filter(function (el) {
      return !el.disabled && el.tabIndex >= 0 && el.offsetParent !== null && !el.closest('[hidden]');
    });
  }
  function trap(e) {
    var f = focusables();
    if (!f.length) { e.preventDefault(); dlg.focus(); return; }
    var first = f[0], last = f[f.length - 1], a = document.activeElement;
    if (e.shiftKey && (a === first || a === dlg)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
  }
  function lock() {
    var de = document.documentElement, sw = window.innerWidth - de.clientWidth;
    padWas = document.body.style.paddingRight;
    if (sw > 0) document.body.style.paddingRight = sw + 'px';
    de.classList.add('cmx-lock');
  }
  function unlock() {
    document.documentElement.classList.remove('cmx-lock');
    document.body.style.paddingRight = padWas;
  }

  function open(opts) {
    opts = opts || {};
    build();
    clearTimeout(closeTimer);
    opener = opts.opener || document.activeElement;
    setTopic(opts.topic || 'expert');
    if (doneBox.hidden === false) { doneBox.hidden = true; form.hidden = false; }
    say('', '');
    if (!root.classList.contains('is-open')) lock();
    root.classList.add('is-open');
    root.setAttribute('aria-hidden', 'false');
    void root.offsetWidth;
    root.classList.add('is-show');
    var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
    var target = fine ? $('#cmxF') : dlg;
    setTimeout(function () { try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); } }, 60);
  }

  function close() {
    if (!root || !root.classList.contains('is-open')) return;
    root.classList.remove('is-show');
    root.setAttribute('aria-hidden', 'true');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () {
      root.classList.remove('is-open');
      unlock();
      if (opener && opener.focus && document.contains(opener)) { try { opener.focus({ preventScroll: true }); } catch (e) {} }
    }, 300);
  }

  /* ---------------- triggers ---------------- */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest('a,button') : null;
    if (!a || (root && root.contains(a))) return;
    if (!a.hasAttribute('data-contact-modal')) {
      var t = (a.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.length > 40 || !/^talk to (our )?experts?$/i.test(t)) return;
    }
    e.preventDefault();
    e.stopPropagation();
    open({ topic: a.getAttribute('data-contact-topic') || 'expert', opener: a });
  }, true);

  window.openContactModal = function (o) { open(o || {}); };
  window.closeContactModal = close;
})();
