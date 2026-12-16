/* DevDuo Studio - cookie consent.
   Shown as a centred dialog on the first visit. Google Analytics and the Meta (Facebook) Pixel load ONLY after the visitor
   taps "Accept all". "Reject all" is just as easy and also closes the dialog, and the choice can be
   changed any time from "Cookie settings" in the footer (any element with data-cookie-settings).
   The choice is stored in this browser (localStorage) for 12 months, then the banner asks again.
   Google Consent Mode v2 defaults are set to "denied" before anything else.
   VERSION goes up whenever the list of tags changes, so earlier answers are asked again. */
(function () {
  var GA_ID = 'G-KCSF0T8MST';
  var PIXEL_ID = '1371498261591127';
  var VERSION = 2; // 1 = Analytics only, 2 = Analytics + Meta Pixel
  var KEY = 'dd-cookie-consent';
  var MAX_AGE = 365 * 24 * 60 * 60 * 1000;

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && v.v === VERSION && (v.choice === 'granted' || v.choice === 'denied') && Date.now() - v.at < MAX_AGE) return v.choice;
    } catch (e) {}
    return null;
  }
  function save(choice) { try { localStorage.setItem(KEY, JSON.stringify({ choice: choice, v: VERSION, at: Date.now() })); } catch (e) {} }

  var loaded = false;
  function loadAnalytics() {
    if (loaded) return; loaded = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA_ID);
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    loadPixel();
  }
  function loadPixel() {
    /* Meta Pixel base code (same pixel as the old site), run only after consent */
    !function (f, b, e, v, n, t, x) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; x = b.getElementsByTagName(e)[0]; x.parentNode.insertBefore(t, x);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID);
    fbq('track', 'PageView');
  }
  function clearGaCookies() {
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (/^(_ga|_fbp|_fbc)/.test(name)) {
        var host = location.hostname, parts = host.split('.');
        var domains = ['', host, '.' + host];
        if (parts.length > 1) domains.push('.' + parts.slice(-2).join('.'));
        domains.forEach(function (d) { document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : ''); });
      }
    });
  }

  var css = '.dd-cc-back{position:fixed;inset:0;z-index:9998;background:rgba(34,23,15,.55);display:flex;align-items:center;justify-content:center;padding:1em;' +
    'font:15px/1.5 "Inter Tight","Helvetica Neue",Helvetica,Arial,sans-serif}' +
    '.dd-cc{width:100%;max-width:27em;background:#FBF8F3;color:#22170F;border-radius:.8em;padding:1.6em 1.5em 1.4em;box-shadow:0 20px 60px rgba(0,0,0,.3)}' +
    '.dd-cc h2{font-size:1.35em;font-weight:600;letter-spacing:-.02em;margin:0 0 .5em;line-height:1.2}' +
    '.dd-cc p{margin:0 0 1.2em}.dd-cc a{color:#5A3B28;text-decoration:underline;text-underline-offset:.2em}' +
    '.dd-cc-btns{display:grid;grid-template-columns:1fr 1fr;gap:.6em}' +
    '.dd-cc button{font:inherit;font-weight:600;min-height:46px;padding:0 1em;border-radius:999px;cursor:pointer;border:1.5px solid #22170F}' +
    '.dd-cc .dd-yes{background:#22170F;color:#F3ECE2}.dd-cc .dd-no{background:transparent;color:#22170F}' +
    '.dd-cc button:hover{background:#5A3B28;border-color:#5A3B28;color:#F3ECE2}' +
    '.dd-cc button:focus-visible{outline:3px solid #A9773F;outline-offset:2px}' +
    'html.dd-cc-open{overflow:hidden}';

  var back = null, box = null, lastFocus = null;
  function hide() {
    if (back) { back.remove(); back = null; box = null; }
    document.documentElement.classList.remove('dd-cc-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function show() {
    if (back) return;
    if (!document.getElementById('dd-cc-style')) {
      var st = document.createElement('style'); st.id = 'dd-cc-style'; st.textContent = css; document.head.appendChild(st);
    }
    lastFocus = document.activeElement;
    back = document.createElement('div'); back.className = 'dd-cc-back';
    box = document.createElement('div');
    box.className = 'dd-cc'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'dd-cc-title'); box.setAttribute('aria-describedby', 'dd-cc-text');
    /* Wording names the purposes (needed for informed consent); the exact tools are listed on the privacy page. */
    box.innerHTML = '<h2 id="dd-cc-title">We value your privacy</h2>' +
      '<p id="dd-cc-text">We use cookies to understand how visitors use our site and to measure our ads. ' +
      'You can accept or reject them, and change your choice any time. <a href="/privacy.html">Privacy policy</a></p>' +
      '<div class="dd-cc-btns"><button type="button" class="dd-no">Reject all</button><button type="button" class="dd-yes">Accept all</button></div>';
    back.appendChild(box);
    /* keep scrolling inside the dialog from moving the page behind it (incl. the smooth-scroll library) */
    ['wheel', 'touchmove'].forEach(function (ev) { back.addEventListener(ev, function (e) { e.stopPropagation(); if (e.target === back) e.preventDefault(); }, { passive: false }); });
    /* keep keyboard focus inside the dialog */
    back.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = box.querySelectorAll('a, button'), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    box.querySelector('.dd-yes').addEventListener('click', function () { save('granted'); hide(); loadAnalytics(); });
    box.querySelector('.dd-no').addEventListener('click', function () {
      var wasOn = loaded; save('denied'); hide(); clearGaCookies();
      gtag('consent', 'update', { analytics_storage: 'denied' });
      if (wasOn) location.reload(); // stop the already-loaded Analytics and Pixel scripts
    });
    document.body.appendChild(back);
    document.documentElement.classList.add('dd-cc-open');
    box.querySelector('.dd-yes').focus({ preventScroll: true });
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-cookie-settings]');
    if (t) { e.preventDefault(); show(); }
  });

  function init() {
    var choice = read();
    if (choice === 'granted') window.addEventListener('load', function () { setTimeout(loadAnalytics, 1500); });
    else if (choice === null) show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
