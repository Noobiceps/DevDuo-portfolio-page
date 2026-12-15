/* Contact form: honeypot + minimum time + Cloudflare Turnstile.
   The form posts to Formspree (set the action in contact.html). */
(function () {
  var form = document.getElementById("contact-form");
  if (!form) return;

  var msg = document.getElementById("form-status");
  var loaded = document.getElementById("form_loaded_at");
  var MIN_MS = 3000;                       // humans need a few seconds; scripts are instant
  loaded.value = String(Date.now());

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    // 1) Honeypot: a hidden field real people never fill in.
    //    Bots that fill everything get a fake "sent" message and nothing is sent.
    if (form.website.value) {
      msg.textContent = "Thanks, your message was sent.";
      return;
    }

    // 2) Timing: a form sent within a few seconds of loading is almost always a bot.
    if (Date.now() - Number(loaded.value) < MIN_MS) {
      msg.textContent = "Please take a moment to check your message, then send it again.";
      return;
    }

    // 3) Normal browser validation for required fields.
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    // 4) Turnstile: the widget adds a token only after the check is passed.
    var token = form.querySelector('[name="cf-turnstile-response"]');
    if (!token || !token.value) {
      msg.textContent = "Please complete the security check above the button.";
      return;
    }

    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    msg.textContent = "Sending...";

    try {
      var res = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      });
      if (res.ok) {
        form.reset();
        loaded.value = String(Date.now());
        if (window.turnstile) window.turnstile.reset();
        msg.textContent = "Thanks. We have your message and will reply by email.";
      } else {
        msg.textContent = "Sorry, the message did not send. Please email us at devduostudio26@gmail.com.";
      }
    } catch (err) {
      msg.textContent = "Network problem. Please try again, or email us directly.";
    } finally {
      btn.disabled = false;
    }
  });
})();
