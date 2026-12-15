/* Shared footer for every page.
   To change the footer, edit ONLY this file. Every page loads it. */
(function () {
  var el = document.getElementById("site-footer");
  if (!el) return;
  el.innerHTML =
    '<div class="wrap footer-inner">' +
      '<div class="footer-cta">' +
        '<p class="footer-line">Have a task that takes too long by hand?</p>' +
        '<a class="cta" href="contact.html">Let\'s talk</a>' +
      '</div>' +
      '<nav class="footer-nav" aria-label="Footer">' +
        '<a href="services.html">Services</a>' +
        '<a href="projects.html">Projects</a>' +
        '<a href="automation.html">Automation</a>' +
        '<a href="about.html">About</a>' +
        '<a href="contact.html">Contact</a>' +
      '</nav>' +
      '<div class="footer-meta">' +
        '<a href="mailto:devduostudio26@gmail.com">devduostudio26@gmail.com</a><br>' +
        '<a href="https://www.linkedin.com/in/devduo-studio-b7164043b/" rel="noopener">LinkedIn</a> &middot; ' +
        '<a href="https://github.com/Noobiceps" rel="noopener">GitHub</a><br>' +
        '&copy; 2026 DevDuo Studio &middot; Shudh &amp; Ankita &middot; India' +
      '</div>' +
    '</div>';
})();
