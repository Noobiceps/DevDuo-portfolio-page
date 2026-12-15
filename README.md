# DevDuo Studio website

## Pages
- index.html: home
- services.html, projects.html, automation.html, about.html, contact.html

## Shared files (edit once, every page uses them)
- footer.js: the footer on every page. Change links, email or text here only.
- styles.css: all colours and layout. Colours are at the top, in :root.
- contact.js: contact form checks (honeypot, timer, Turnstile).

## Set up the contact form (one time)
1. Formspree: create a free form at formspree.io, copy the form ID, and replace
   YOUR_FORM_ID in contact.html (the form action line).
2. Cloudflare Turnstile: create a widget at dash.cloudflare.com (Turnstile), add
   devduostudio.com as a domain, copy the site key, and replace
   YOUR_TURNSTILE_SITE_KEY in contact.html.
   While testing you can use the test site key 1x00000000000000000000AA (always passes).
   Replace it with your real key before going live.

## SEO and AEO checklist
- Every page has its own title, description, canonical URL and JSON-LD.
- sitemap.xml lists all pages. Submit it in Google Search Console.
- llms.txt gives AI assistants a short, accurate summary of the business.
- Before going live: add a real 1200 x 630 share image and point og:image to it.
- Testimonials: none are published. Add real client quotes only with their permission.
