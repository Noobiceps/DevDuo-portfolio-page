
/* ===== Hero visual for this version ===== */

window.initHeroVisual = function (opt) {
  var stage = document.querySelector('.dash'); if (!stage) return;
  var nums = Array.prototype.slice.call(stage.querySelectorAll('[data-count]'));
  var clock = stage.querySelector('.d-clock');
  function fmt(n) { return n.toLocaleString('en-IN'); }
  function run() {
    var t0 = performance.now();
    (function tick(now) {
      var p = Math.max(0, Math.min(1, (now - t0) / 1400)), e = 1 - Math.pow(1 - p, 3);
      nums.forEach(function (el) { el.textContent = (el.getAttribute('data-prefix') || '') + fmt(Math.round(+el.getAttribute('data-count') * e)); });
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }
  if (opt.reduce) { nums.forEach(function (el) { el.textContent = (el.getAttribute('data-prefix') || '') + fmt(+el.getAttribute('data-count')); }); return; }
  var onScreen = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; stage.classList.toggle('is-off', !onScreen); }).observe(stage);
  function live() { return onScreen && !document.hidden; }
  setTimeout(run, 900); setInterval(function () { if (live()) run(); }, 6000);
  var m = 41; setInterval(function () { if (!live()) return; m = (m + 1) % 60; clock.textContent = '09:' + (m < 10 ? '0' : '') + m; }, 6000);
};



/* =====================================================================
   SITE MOTION
   ===================================================================== */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger && window.SplitText && window.CustomEase && window.Flip);
  var lenis = null;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };


  function safe(name, fn) { try { fn(); } catch (e) { if (window.console) console.warn('[devduo] ' + name + ' skipped:', e); } }

  if (!hasGsap) {
    root.classList.add('no-gsap');
  } else {
    gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Flip);
    CustomEase.create('primary', '0.62, 0.05, 0.01, 0.99');
    CustomEase.create('primaryOut', '0.17, 0.84, 0.44, 1');
    gsap.defaults({ duration: 1.25 });
  }

  /* ---------- smooth scroll ---------- */
  safe('lenis', function () {
    if (!hasGsap || reduce || !window.Lenis) return;
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  });
  function stopScroll() { if (lenis) lenis.stop(); else root.classList.add('no-scroll'); }
  function startScroll() { if (lenis) lenis.start(); else root.classList.remove('no-scroll'); }
  function scrollToTarget(t) {
    if (lenis) { lenis.scrollTo(t, { duration: 1.4, easing: function (x) { return 1 - Math.pow(1 - x, 4); } }); return; }
    if (t === 0) window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ---------- anchor links ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id === '#' || id === '#main') return;
      var t = (id === '#top') ? 0 : document.querySelector(id);
      if (t === null) return;
      e.preventDefault();
      closeMenu();
      scrollToTarget(t);
      if (history.replaceState) history.replaceState(null, '', id === '#top' ? location.pathname : id);
    });
  });

  /* ---------- mobile menu ---------- */
  var menuBtn = $('.menu-btn'), menu = $('#nav-mobile'), menuOpen = false, menuTl = null;
  function openMenu() {
    if (menuOpen || !menu) return; menuOpen = true;
    root.classList.add('menu-open'); menuBtn.setAttribute('aria-expanded', 'true'); $('.menu-label').textContent = 'Close';
    menu.inert = false; menu.removeAttribute('inert'); stopScroll();
    if (hasGsap) {
      if (menuTl) menuTl.kill();                       /* a fast second tap must not let the old animation finish */
      gsap.set(menu, { visibility: 'visible' });
      var tl = menuTl = gsap.timeline();
      tl.to(menu, { y: '100%', duration: 1.25, ease: 'primary' }, 0)
        .fromTo($$('.m-link', menu), { yPercent: 120 }, { yPercent: 0, stagger: { amount: 0.2 }, duration: 0.6, ease: 'primaryOut' }, 0.35)
        .fromTo($$('.m-foot div', menu), { yPercent: 120 }, { yPercent: 0, duration: 0.6, ease: 'primaryOut' }, 0.7);
    } else { menu.style.visibility = 'visible'; menu.style.transform = 'translateY(100%)'; }
  }
  function closeMenu() {
    if (!menuOpen || !menu) return; menuOpen = false;
    root.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', 'false'); $('.menu-label').textContent = 'Menu';
    menu.inert = true; menu.setAttribute('inert', ''); startScroll();
    if (hasGsap) {
      if (menuTl) menuTl.kill();
      var tl = menuTl = gsap.timeline({ onComplete: function () { if (!menuOpen) gsap.set(menu, { visibility: 'hidden' }); } });
      tl.to($$('.m-link', menu), { yPercent: 120, stagger: { amount: 0.2, from: 'end' }, duration: 0.5, ease: 'primaryOut' }, 0)
        .to(menu, { y: '0%', duration: 1.25, ease: 'primary' }, 0.2);
    } else { menu.style.transform = ''; menu.style.visibility = 'hidden'; }
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { menuOpen ? closeMenu() : openMenu(); });
  window.addEventListener('resize', function () { if (window.innerWidth > 767) closeMenu(); });

  /* ---------- nav colour follows whatever is underneath ---------- */
  /* Finds the colour zone under the nav from the zones' positions: the last zone in page order
     that covers the nav line wins (same result as hit-testing, which was the costliest
     work on every scroll frame on phones). Styles are written only when they change. */
  var nav = $('.nav'), navZones = $$('[data-nav-zone]'), navLast = '';
  function navColor() {
    if (!nav || menuOpen) return;
    var y = nav.offsetHeight / 2, x = window.innerWidth / 2;
    for (var i = navZones.length - 1; i >= 0; i--) {
      var z = navZones[i], r = z.getBoundingClientRect();
      if (r.height > 0 && r.top <= y && r.bottom > y && r.left <= x && r.right > x) {
        var cs = getComputedStyle(z), key = cs.color + '|' + cs.backgroundColor;
        if (key !== navLast) { navLast = key; nav.style.color = cs.color; nav.style.setProperty('--nav-bg', cs.backgroundColor); }
        return;
      }
    }
  }
  var navTick = false;
  function queueNav() { if (!navTick) { navTick = true; requestAnimationFrame(function () { navTick = false; navColor(); }); } }
  window.addEventListener('scroll', queueNav, { passive: true });
  if (lenis) lenis.on('scroll', queueNav);
  window.addEventListener('resize', queueNav);

  /* ---------- copy email ---------- */
  $$('[data-copy]').forEach(function (b) {
    var label = b.textContent, t;
    function done(ok) { b.textContent = ok ? 'Copied ✓' : 'Press Ctrl+C'; b.classList.toggle('ok', ok); clearTimeout(t); t = setTimeout(function () { b.textContent = label; b.classList.remove('ok'); }, 1800); }
    function fallback(text) { var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); done(ok); }
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy');
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallback(text); });
      else fallback(text);
    });
  });

  /* ---------- reviews accordion ---------- */
  var partners = $$('.partner-item');
  var desktopMQ = window.matchMedia('(min-width: 768px)');
  function setPartner(item, open, instant) {
    var content = $('.partner-item-content', item), row = $('.partner-row', item), img = $('.client-img', item), name = $('.client-name', item);
    item.classList.toggle('active', open); row.setAttribute('aria-expanded', String(open));
    if (!hasGsap) return;
    var d = instant ? 0 : 0.8;
    if (open) gsap.to(content, { height: 'auto', duration: d, ease: 'primary' });
    else gsap.to(content, { height: 0, duration: d, ease: 'primary' });
    if (desktopMQ.matches) {
      gsap.to(img, { scale: open ? 1 : 0, duration: instant ? 0 : 0.3, ease: 'power2.out' });
      gsap.to(name, { x: open ? 0 : '-3.3em', duration: instant ? 0 : 0.3, ease: 'power2.out' });
    } else { gsap.set([img, name], { clearProps: 'transform' }); }
  }
  partners.forEach(function (item, i) {
    setPartner(item, i === 0, true);
    var row = $('.partner-row', item), img = $('.client-img', item), name = $('.client-name', item);
    function toggle() {
      var was = item.classList.contains('active');
      partners.forEach(function (p) { if (p.classList.contains('active')) setPartner(p, false); });
      if (!was) setPartner(item, true);
    }
    row.addEventListener('click', toggle);
    row.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    if (hasGsap) {
      item.addEventListener('mouseenter', function () { if (!desktopMQ.matches || item.classList.contains('active')) return; gsap.to(img, { scale: 1, duration: 0.3, ease: 'power2.out' }); gsap.to(name, { x: 0, duration: 0.3, ease: 'power2.out' }); });
      item.addEventListener('mouseleave', function () { if (!desktopMQ.matches || item.classList.contains('active')) return; gsap.to(img, { scale: 0, duration: 0.3, ease: 'power2.out' }); gsap.to(name, { x: '-3.3em', duration: 0.3, ease: 'power2.out' }); });
    }
  });
  desktopMQ.addEventListener && desktopMQ.addEventListener('change', function () { partners.forEach(function (p) { setPartner(p, p.classList.contains('active'), true); }); });

  /* ---------- hero visual: click to grow full screen (Flip) ---------- */
  var itemWrap = $('.reels-item-wrap'), modal = itemWrap ? $('.reels-modal', itemWrap) : null;
  var modalWrap = $('.reels-modal-wrap'), closeBtn = $('.close-btn'), isFull = false, busy = false;
  function openReels() {
    if (isFull || busy || !modal) return; busy = true; stopScroll();
    modalWrap.classList.add('active'); modalWrap.setAttribute('aria-hidden', 'false');
    if (hasGsap) {
      var st = Flip.getState(modal); modalWrap.appendChild(modal); modal.classList.add('fullscreen');
      Flip.from(st, { duration: reduce ? 0 : 1, ease: 'primary', absolute: true, scale: true, onComplete: function () { isFull = true; busy = false; } });
    } else { modalWrap.appendChild(modal); modal.classList.add('fullscreen'); isFull = true; busy = false; }
    closeBtn.classList.add('show'); closeBtn.focus();
    document.dispatchEvent(new CustomEvent('herovisual:resize'));
  }
  function closeReels() {
    if (!isFull || busy) return; busy = true;
    closeBtn.classList.remove('show');
    var finish = function () { modal.classList.remove('fullscreen'); modalWrap.classList.remove('active'); modalWrap.setAttribute('aria-hidden', 'true'); isFull = false; busy = false; startScroll(); document.dispatchEvent(new CustomEvent('herovisual:resize')); };
    if (hasGsap) {
      var st = Flip.getState(modal); itemWrap.insertBefore(modal, itemWrap.firstChild);
      Flip.from(st, { duration: reduce ? 0 : 1, ease: 'primary', absolute: true, scale: true, onComplete: finish });
    } else { itemWrap.insertBefore(modal, itemWrap.firstChild); finish(); }
    itemWrap.focus({ preventScroll: true });
  }
  if (itemWrap) {
    itemWrap.addEventListener('click', openReels);
    itemWrap.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openReels(); } });
  }
  if (closeBtn) closeBtn.addEventListener('click', closeReels);

  /* ---------- keyboard ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (isFull) closeReels(); else closeMenu(); }
  });

  if (window.initHeroVisual) safe('hero visual', function () { window.initHeroVisual({ gsap: hasGsap ? window.gsap : null, reduce: reduce }); });

  if (!hasGsap) { root.classList.add('hero-ready'); navColor(); return; }

  /* =================== GSAP MOTION =================== */
  var mm = gsap.matchMedia();

  function start() {
    if (reduce) {
      root.classList.add('hero-ready');
      navColor();
      return;
    }

    /* text reveal: lines slide up out of a mask when scrolled into view */
    safe('text reveal', function () {
      $$('[data-text-reveal]').forEach(function (el) {
        SplitText.create(el, {
          type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true, aria: 'none',
          onSplit: function (self) {
            return gsap.from(self.lines, { yPercent: 110, stagger: 0.1, duration: 1.25, ease: 'primaryOut', scrollTrigger: { trigger: el, start: 'top 85%' } });
          }
        });
      });
      $$('[data-reveal-block]').forEach(function (el) {
        gsap.from(el.children, { y: '2em', opacity: 0, stagger: 0.12, duration: 1.25, ease: 'primaryOut', scrollTrigger: { trigger: el, start: 'top 85%' } });
      });
    });

    /* marquees: endless, linear */
    safe('marquee', function () {
      $$('.marquee').forEach(function (box) {
        /* start paused: they only run while the strip is on screen */
        var tws = [gsap.to($$('[data-marquee]', box), { xPercent: -100, ease: 'none', duration: 40, repeat: -1, paused: true })];
        $$('.mark', box).forEach(function (m) { tws.push(gsap.to(m, { rotation: 360, ease: 'none', duration: 12, repeat: -1, paused: true })); });
        var st = ScrollTrigger.create({ trigger: box, start: 'top bottom', end: 'bottom top', onToggle: function (self) { tws.forEach(function (t) { self.isActive ? t.play() : t.pause(); }); } });
        if (st.isActive) tws.forEach(function (t) { t.play(); });
      });
    });

    /* tool rows: speed up with scroll speed, follow scroll direction, pause on hover */
    safe('tool marquee', function () {
      $$('[data-tr-marquee]').forEach(function (row) {
        var panels = $$('.logo-panel', row), dir = row.hasAttribute('data-reverse') ? 1 : -1;
        var dur = panels[0].offsetWidth / 60;
        /* start paused: the row only moves while it is on screen */
        var tl = gsap.timeline({ repeat: -1, paused: true, onReverseComplete: function () { tl.progress(1); } });
        var rowST = ScrollTrigger.create({ trigger: row, start: 'top bottom', end: 'bottom top', onToggle: function (self) { self.isActive ? tl.resume() : tl.pause(); } });
        tl.fromTo(panels, { xPercent: dir === -1 ? 0 : -100 }, { xPercent: dir === -1 ? -100 : 0, ease: 'none', duration: dur });
        if (rowST.isActive) tl.resume();
        var base = 1, speed = { v: 1 }, paused = false;
        ScrollTrigger.create({
          trigger: 'body', start: 'top top', end: 'bottom bottom',
          onUpdate: function (self) {
            base = self.direction;
            if (paused || !rowST.isActive) return; /* row off screen: no speed tweens while scrolling */
            var v = gsap.utils.clamp(-14, 14, self.getVelocity() * 0.006);
            speed.v = v || base;
            gsap.to(speed, { v: base, duration: 0.6, overwrite: true, onUpdate: function () { tl.timeScale(speed.v); } });
          }
        });
        if (window.matchMedia('(pointer: fine)').matches) {
          row.addEventListener('mouseenter', function () { paused = true; gsap.to(speed, { v: 0, duration: 0.5, onUpdate: function () { tl.timeScale(speed.v); } }); });
          row.addEventListener('mouseleave', function () { paused = false; gsap.to(speed, { v: base, duration: 0.5, onUpdate: function () { tl.timeScale(speed.v); } }); });
        }
      });
    });

    /* projects: sand -> espresso, title shrinks from 1.75x */
    safe('work section', function () {
      var sec = $('.work'), block = $('.work-head-block'), headWrap = $('.work-head-wrap');
      mm.add('(min-width: 768px)', function () {
        gsap.timeline({ scrollTrigger: { trigger: block, start: 'bottom 75%', end: 'bottom bottom', scrub: 1 } })
          .fromTo(sec, { backgroundColor: '#D8BA8A', color: '#22170F' }, { backgroundColor: '#22170F', color: '#F3ECE2', ease: 'none' });
        gsap.from(headWrap, { scale: 1.75, ease: 'none', scrollTrigger: { trigger: block, start: 'top top', end: 'bottom 50%', scrub: 1 } });
      });
      mm.add('(max-width: 767px)', function () {
        gsap.timeline({ scrollTrigger: { trigger: block, start: 'bottom 90%', end: 'bottom bottom', scrub: 1 } })
          .fromTo(sec, { backgroundColor: '#D8BA8A', color: '#22170F' }, { backgroundColor: '#22170F', color: '#F3ECE2', ease: 'none' });
      });
    });

    /* project hover: picture eases back, name rises letter by letter, the others go grey */
    safe('work hover', function () {
      mm.add('(min-width: 768px) and (pointer: fine)', function () {
        var items = $$('.work-item');
        var splits = [];
        items.forEach(function (item) {
          var img = $('.work-img-content', item), ov = $('.work-item-overlay', item), name = $('.work-text-name', item);
          if (!img || !ov || !name) return;
          var st = SplitText.create(name, { type: 'words,chars', mask: 'words' }); splits.push(st);
          gsap.set(st.chars, { yPercent: 100 }); gsap.set(ov, { autoAlpha: 0 });
          var inTl, outTl;
          item.addEventListener('mouseenter', function () {
            if (outTl) outTl.kill();
            inTl = gsap.timeline()
              .to(img, { scale: 0.95, duration: 0.8, ease: 'power3.out' }, 0)
              .to(st.chars, { yPercent: 0, duration: 0.6, stagger: 0.035, ease: 'power3.out' }, 0)
              .to(ov, { autoAlpha: 1, duration: 0.6, ease: 'power3.out' }, 0);
            items.forEach(function (o) { if (o !== item) gsap.to(o, { filter: 'grayscale(100%)', opacity: 0.55, duration: 0.3 }); });
          });
          item.addEventListener('mouseleave', function () {
            if (inTl) inTl.kill();
            outTl = gsap.timeline()
              .to(img, { scale: 1, duration: 0.8, ease: 'power3.out' }, 0)
              .to(st.chars, { yPercent: 100, duration: 0.6, stagger: 0.035, ease: 'power3.out' }, 0)
              .to(ov, { autoAlpha: 0, duration: 0.4, ease: 'power3.out' }, 0);
            items.forEach(function (o) { gsap.to(o, { filter: 'grayscale(0%)', opacity: 1, duration: 0.3 }); });
          });
        });
        return function () { splits.forEach(function (s) { s.revert(); }); };
      });
    });

    /* automation: light card grows from a small card to full screen; the picture opens inside the headline */
    safe('automation section', function () {
      var sec = $('.branding');
      mm.add('(min-width: 768px)', function () {
        var items = $$('.branding-item', sec), head = $('.branding-head', sec), wrap = $('.branding-head-wrap', sec);
        var img = $('[data-branding-img]', sec), tw = $('[data-text-wrap]', sec);
        var block = $('.branding-block', sec);
        gsap.set(items, { yPercent: 60, opacity: 0 });
        /* one scrubbed timeline over the whole pinned stretch: everything settles before the section moves on */
        gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: block, start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true } })
          .fromTo(head, { y: '50vh' }, { y: '0vh', duration: 0.1 }, 0)
          .fromTo(head, { scale: 0.55 }, { scale: 1, duration: 0.5 }, 0)
          .fromTo(wrap, { scale: 1.6 }, { scale: 1, duration: 0.5 }, 0)
          .fromTo(img, { width: '0em' }, { width: '2em', duration: 0.42 }, 0.08)
          .fromTo(tw, { x: '-0.75em' }, { x: '0em', duration: 0.42 }, 0.08)
          .fromTo(wrap, { yPercent: 35 }, { yPercent: 0, duration: 0.42 }, 0.08)
          .to(wrap, { y: function () { var lab = $('.branding-label', sec), cont = $('.branding-content', sec); var gapMid = (lab.offsetTop + lab.offsetHeight + cont.offsetTop) / 2; return Math.min(0, gapMid - (wrap.offsetTop + wrap.offsetHeight / 2)); }, duration: 0.25, ease: 'power1.inOut' }, 0.58)
          .to(items, { yPercent: 0, opacity: 1, duration: 0.18, stagger: 0.05, ease: 'power2.out' }, 0.62)
          .to({}, { duration: 0.08 });
      });
      mm.add('(max-width: 767px)', function () {
        gsap.from($$('.branding-item', sec), { y: '2em', opacity: 0, stagger: 0.15, duration: 1, ease: 'primaryOut', scrollTrigger: { trigger: $('.branding-content', sec), start: 'top 85%' } });
      });
    });

    /* tech stack: giant letters fly in from below while sliding sideways; cards rise one after another */
    safe('stack section', function () {
      var sec = $('.service'), text = $('.service-text', sec);
      var split = SplitText.create(text, { type: 'chars', charsClass: 'char' });
      mm.add('(min-width: 768px)', function () {
        gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 80%', end: 'bottom top', scrub: 1 } })
          .fromTo($('.service-head', sec), { x: '50vw' }, { x: '-80vw', ease: 'none' });
        gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 80%', end: 'bottom bottom', scrub: 1 } })
          .from(split.chars, { y: '75svh', scale: 1.5, stagger: { each: 0.3 } });
        gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 1 } })
          .fromTo($$('.service-item', sec), { y: '100svh' }, { y: '0svh', stagger: 0.2, ease: 'none' });
      });
      mm.add('(max-width: 767px)', function () {
        gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 80%', end: 'bottom top', scrub: 1 } })
          .fromTo($('.service-head', sec), { x: '60vw' }, { x: '-140vw', ease: 'none' });
        gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 80%', end: 'top 20%', scrub: 1 } })
          .from(split.chars, { y: '30vh', scale: 1.5, stagger: { each: 0.3 } });
        $$('.service-item', sec).forEach(function (c) {
          gsap.from(c, { y: '3em', opacity: 0, duration: 1, ease: 'primaryOut', scrollTrigger: { trigger: c, start: 'top 90%' } });
        });
      });
    });

    /* cards on the websites section rise in */
    safe('plan cards', function () {
      gsap.from($$('.plan-item'), { y: '6em', opacity: 0, duration: 1.25, ease: 'primaryOut', stagger: { amount: 0.4 }, scrollTrigger: { trigger: '.plan-content', start: 'top 85%' } });
      gsap.from($$('.step-item .n'), { opacity: 0, x: '-1em', duration: 1, stagger: 0.15, ease: 'primaryOut', scrollTrigger: { trigger: '.step-content', start: 'top 80%' } });
      if ($$('.partner-item').length) gsap.from($$('.partner-item'), { y: '2.5em', opacity: 0, duration: 1.1, stagger: 0.08, ease: 'primaryOut', scrollTrigger: { trigger: '.partner-list', start: 'top 85%' } });
      gsap.from($$('.footer-links > div'), { y: '2em', opacity: 0, duration: 1.1, stagger: 0.1, ease: 'primaryOut', scrollTrigger: { trigger: '.footer-links', start: 'top 90%' } });
    });

    /* each marked section slides over the one before; the one before drops back and darkens (desktop) */
    safe('section overlap', function () {
      mm.add('(min-width: 768px)', function () {
        var made = [];
        $$('[data-overlap-previous]').forEach(function (sec) {
          var prev = sec.previousElementSibling;
          if (!prev) { var p = sec.parentElement; prev = p && p.previousElementSibling; }  /* footer sits after <main> */
          if (sec.id === 'contact') prev = $('#main').lastElementChild;
          if (!prev) return;
          var ov = document.createElement('div'); ov.className = 'g-overlay'; prev.appendChild(ov); made.push(ov);
          gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true } })
            .to(prev, { y: function () { return window.innerHeight / 4; }, rotate: 0.001, ease: 'none' }, 0)
            .to(ov, { opacity: 0.5, ease: 'none' }, 0);
          ScrollTrigger.create({
            trigger: sec, start: 'top bottom', end: 'top top',
            onEnter: function () { gsap.set(sec, { zIndex: 1 }); gsap.set(prev, { zIndex: 0 }); },
            onLeaveBack: function () { gsap.set(sec, { zIndex: 'auto' }); gsap.set(prev, { zIndex: 'auto' }); }
          });
        });
        return function () { made.forEach(function (o) { o.remove(); }); };
      });
    });

    /* hero visual follows the mouse across its half of the hero (desktop) */
    safe('reels follow', function () {
      mm.add('(min-width: 768px) and (pointer: fine)', function () {
        var top = $('.hero-top'), wrap = $('.hero-reels'), hero = $('.hero');
        var xTo = gsap.quickTo(wrap, 'x', { duration: 2, ease: 'power3.out' });
        function move(e) {
          if (isFull) return;
          var room = top.getBoundingClientRect().width - wrap.getBoundingClientRect().width;
          xTo(Math.max(0, Math.min(room, e.clientX / window.innerWidth * room)));
        }
        hero.addEventListener('mousemove', move);
        return function () { hero.removeEventListener('mousemove', move); gsap.set(wrap, { x: 0 }); };
      });
    });

    /* first load: the hero builds in straight away (no loading screen) */
    safe('intro', function () {
      if (performance.now() > 850) { root.classList.add('hero-ready'); return; }
      /* phones: the headline is already shown by CSS at first paint, so it is not animated */
      var small = window.matchMedia('(max-width:767px)').matches;
      var head = small ? null : SplitText.create('[data-hero-head]', { type: 'lines,words,chars', mask: 'lines' });
      var text = SplitText.create('[data-hero-text]', { type: 'lines,words', mask: 'lines', aria: 'none' });
      root.classList.add('hero-ready');
      var tl = gsap.timeline();
      if (head) tl.from(head.chars, { yPercent: 110, duration: 0.9, ease: 'primaryOut', stagger: { amount: 0.2 } }, 0);
      tl.from(text.lines, { yPercent: 110, stagger: 0.08, duration: 0.9, ease: 'primaryOut' }, 0.15)
        .from('[data-hero-btn]', { yPercent: 50, opacity: 0, ease: 'primaryOut', duration: 0.8 }, 0.3)
        .from('.reels-wrap', { scale: 0.6, opacity: 0, ease: 'primaryOut', duration: 0.9 }, 0.2)
        .from('.reels-text', { opacity: 0, y: '0.6em', duration: 0.6, ease: 'primaryOut' }, 0.5);
    });

    /* keep nav colour right while scrubbed colours finish easing */
    var navT1, navT2;
    function settleNav() { clearTimeout(navT1); clearTimeout(navT2); navT1 = setTimeout(navColor, 250); navT2 = setTimeout(navColor, 1100); }
    window.addEventListener('scroll', settleNav, { passive: true });
    if (lenis) lenis.on('scroll', settleNav);
    window.addEventListener('load', function () { ScrollTrigger.refresh(); navColor(); });
    navColor();
  }

  var started = false;
  function go() { if (started) return; started = true; safe('start', start); }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(go); setTimeout(go, 700); } else { go(); }
})();
