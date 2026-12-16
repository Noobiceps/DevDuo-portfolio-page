/* DevDuo Studio - cookie consent.
   Google Analytics and the Meta (Facebook) Pixel load ONLY after the visitor taps "Accept". "Reject" is just as easy, and the choice can be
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

  var css = '.dd-cc{position:fixed;z-index:9999;left:1em;right:1em;bottom:1em;max-width:30em;background:#22170F;color:#F3ECE2;' +
    'border-radius:.6em;padding:1.1em 1.2em;font:15px/1.45 "Inter Tight","Helvetica Neue",Helvetica,Arial,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25)}' +
    '.dd-cc p{margin:0 0 .9em}.dd-cc a{color:#D8BA8A;text-decoration:underline}' +
    '.dd-cc-btns{display:flex;gap:.6em;flex-wrap:wrap}.dd-cc button{font:inherit;font-weight:500;min-height:44px;padding:0 1.3em;border-radius:999px;cursor:pointer;' +
    'border:1px solid #D8BA8A}.dd-cc .dd-yes{background:#D8BA8A;color:#22170F}.dd-cc .dd-no{background:transparent;color:#F3ECE2}' +
    '.dd-cc button:focus-visible{outline:2px solid #F3ECE2;outline-offset:2px}' +
    '@media (min-width:768px){.dd-cc{right:auto}}';

  var box = null;
  function hide() { if (box) { box.remove(); box = null; } }
  function show() {
    if (box) return;
    if (!document.getElementById('dd-cc-style')) {
      var st = document.createElement('style'); st.id = 'dd-cc-style'; st.textContent = css; document.head.appendChild(st);
    }
    box = document.createElement('div');
    box.className = 'dd-cc'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Cookie consent');
    box.innerHTML = '<p>With your OK, we use Google Analytics to see how visitors use this site and the Meta (Facebook) Pixel ' +
      'to measure our Facebook and Instagram ads. Both set cookies. <a href="/privacy.html">Privacy &amp; cookies</a></p>' +
      '<div class="dd-cc-btns"><button type="button" class="dd-yes">Accept</button><button type="button" class="dd-no">Reject</button></div>';
    box.querySelector('.dd-yes').addEventListener('click', function () { save('granted'); hide(); loadAnalytics(); });
    box.querySelector('.dd-no').addEventListener('click', function () {
      var wasOn = loaded; save('denied'); hide(); clearGaCookies();
      gtag('consent', 'update', { analytics_storage: 'denied' });
      if (wasOn) location.reload(); // stop the already-loaded Analytics and Pixel scripts
    });
    document.body.appendChild(box);
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-cookie-settings]');
    if (t) { e.preventDefault(); show(); var b = box && box.querySelector('.dd-yes'); if (b) b.focus(); }
  });

  function init() {
    var choice = read();
    if (choice === 'granted') window.addEventListener('load', function () { setTimeout(loadAnalytics, 1500); });
    else if (choice === null) show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
