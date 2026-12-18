/* DevDuo Studio - contact form (contact.html).
   Posts to Formspree. Spam protection: hidden honeypot field, a minimum fill time,
   and Cloudflare Turnstile. Turnstile is loaded only when someone starts using the
   form, so the page itself stays fast.
   Links can preselect a service: /contact.html?service=cinema&project=Cinema%20QR */
(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;

  var status = document.getElementById('form-status');
  var loaded = document.getElementById('form_loaded_at');
  var btn = form.querySelector('button[type="submit"]');
  var MIN_MS = 3000;
  loaded.value = String(Date.now());

  // Preselect the service and note where the visitor came from
  var q = new URLSearchParams(location.search);
  var key = (q.get('service') || '').toLowerCase();
  var project = (q.get('project') || '').slice(0, 80);
  if (key) {
    var opt = form.querySelector('#topic option[data-k="' + key.replace(/[^a-z]/g, '') + '"]');
    if (opt) opt.selected = true;
  }
  if (project) form.message.value = 'I would like something like ' + project + '. ';
  document.getElementById('source').value = [key && 'service: ' + key, project && 'project: ' + project, document.referrer && 'from: ' + document.referrer].filter(Boolean).join(' | ');

  // Load Turnstile on first use of the form
  var tsState = 'idle';
  function loadTurnstile() {
    if (tsState !== 'idle') return;
    tsState = 'loading';
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    s.async = true;
    s.onload = function () { tsState = 'ready'; };
    s.onerror = function () { tsState = 'failed'; };
    document.head.appendChild(s);
  }
  ['focusin', 'pointerdown', 'touchstart'].forEach(function (ev) {
    form.addEventListener(ev, loadTurnstile, { once: true, passive: true });
  });

  function say(text, kind) {
    status.textContent = text;
    status.className = 'status' + (kind ? ' ' + kind : '');
  }

  // Phone: keep digits, spaces and dashes only (typed or pasted)
  var phone = form.elements['phone'];
  phone.addEventListener('input', function () {
    var clean = phone.value.replace(/[^0-9 \-]/g, '').slice(0, 15);
    if (clean !== phone.value) phone.value = clean;
  });

  // Clear the error mark as soon as a field is fixed
  form.addEventListener('input', function (e) {
    if (e.target.getAttribute('aria-invalid') === 'true' && e.target.checkValidity()) e.target.removeAttribute('aria-invalid');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Bots that fill every field get a fake "sent" and nothing is sent
    if (form.website.value) { showDone(); return; }

    var bad = Array.prototype.filter.call(form.querySelectorAll('[required], #phone'), function (el) {
      var ok = el.checkValidity() && (el.value.trim() !== '' || !el.required);
      if (ok) el.removeAttribute('aria-invalid'); else el.setAttribute('aria-invalid', 'true');
      return !ok;
    });
    if (bad.length) {
      say('Please fill in the highlighted ' + (bad.length > 1 ? 'fields' : 'field') + '.', 'err');
      bad[0].focus();
      return;
    }

    if (Date.now() - Number(loaded.value) < MIN_MS) {
      say('Please take a moment to check your message, then send it again.', 'err');
      return;
    }

    var token = form.querySelector('[name="cf-turnstile-response"]');
    if (!token || !token.value) {
      loadTurnstile();
      say(tsState === 'failed'
        ? 'The security check could not load. Please message us on WhatsApp or email instead.'
        : 'One moment: please complete the security check just above the button.', 'err');
      return;
    }

    btn.disabled = true;
    say('Sending…');

    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        // Count the enquiry only if the visitor accepted analytics (these exist only then)
        try { if (window.gtag) gtag('event', 'generate_lead', { form: 'contact', topic: form.topic.value }); } catch (_) {}
        try { if (window.fbq) fbq('track', 'Lead'); } catch (_) {}
        showDone();
      })
      .catch(function () {
        say('Sorry, the message did not send. Please WhatsApp +91 79809 37266 or email devduostudio26@gmail.com.', 'err');
        if (window.turnstile) try { turnstile.reset(); } catch (_) {}
      })
      .then(function () { btn.disabled = false; });
  });

  function showDone() {
    var name = (form.elements['name'].value || '').trim().split(' ')[0];
    var by = (form.querySelector('[name="reply_by"]:checked') || {}).value || 'email';
    var wrap = document.getElementById('form-wrap');
    wrap.innerHTML = '<div class="done" tabindex="-1"><div class="tick"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
      '<h2></h2><p></p></div>';
    wrap.querySelector('h2').textContent = 'Thanks' + (name ? ', ' + name : '') + '. We have your message.';
    wrap.querySelector('p').textContent = 'We will reply by ' + (by === 'WhatsApp' ? by : by.toLowerCase()) + ' soon. If it is urgent, WhatsApp us at +91 79809 37266.';
    wrap.querySelector('.done').focus();
  }
})();
