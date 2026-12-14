/* The Business Zone — interactions. No dependencies. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------- page in ---------- */
  requestAnimationFrame(function () {
    setTimeout(function () { document.body.classList.add('loaded'); }, 80);
  });
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- smooth ("liquid") wheel scrolling ----------
     Keeps native scrolling (sticky, keyboard, scrollbar, touch all work);
     only the mouse wheel is eased toward its target. */
  var target = window.scrollY, current = window.scrollY, smoothing = false;
  var useSmooth = finePointer && !reduce;
  function maxScroll() { return doc.scrollHeight - window.innerHeight; }
  function scrollTo(y) {
    target = clamp(y, 0, maxScroll());
    if (!useSmooth) { window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' }); return; }
    if (!smoothing) { current = window.scrollY; smoothing = true; requestAnimationFrame(stepScroll); }
  }
  function stepScroll() {
    current += (target - current) * 0.09;
    if (Math.abs(target - current) < 0.5) { current = target; smoothing = false; }
    window.scrollTo(0, current);
    if (smoothing) requestAnimationFrame(stepScroll);
  }
  if (useSmooth) {
    window.addEventListener('wheel', function (e) {
      if (e.ctrlKey || document.body.classList.contains('lock')) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // sideways trackpad swipes stay native
      // let scrollable inner elements handle their own wheel
      var el = e.target.closest('textarea, select, [data-native-scroll]');
      if (el) return;
      e.preventDefault();
      var delta = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1);
      if (!smoothing) current = target = window.scrollY;
      scrollTo(target + delta);
    }, { passive: false });
    window.addEventListener('scroll', function () {
      if (!smoothing) target = current = window.scrollY;
    }, { passive: true });
  }

  /* ---------- anchor links ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    var el = id === '#top' ? document.body : $(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    var y = id === '#top' ? 0 : el.getBoundingClientRect().top + window.scrollY - (id === '#services' ? 0 : 40);
    scrollTo(y);
    if (history.replaceState) history.replaceState(null, '', id);
  });

  /* ---------- mobile menu ---------- */
  var burger = $('.burger'), menu = $('#menu');
  function openMenu() {
    menu.hidden = false;
    requestAnimationFrame(function () { menu.classList.add('open'); });
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('lock');
  }
  function closeMenu() {
    if (!menu || !menu.classList.contains('open')) return;
    menu.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('lock');
    setTimeout(function () { if (!menu.classList.contains('open')) menu.hidden = true; }, 800);
  }
  if (burger) burger.addEventListener('click', function () {
    menu.classList.contains('open') ? closeMenu() : openMenu();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---------- split statement into words ---------- */
  var statement = $('[data-words]');
  var words = [];
  if (statement) {
    var highlight = { printed: 1, copied: 1, signed: 1, sorted: 1, still: 1, done: 1, right: 1 };
    statement.innerHTML = statement.textContent.trim().split(/\s+/).map(function (w) {
      var key = w.toLowerCase().replace(/[^a-z]/g, '');
      return '<span class="w' + (highlight[key] ? ' hl' : '') + '">' + w + '</span>';
    }).join(' ');
    words = $$('.w', statement);
  }

  /* ---------- reveal on view ---------- */
  $$('.split-txt, .st-head, .tile, .how-head, .intro .label, .big-call, .quick').forEach(function (el) { el.classList.add('rv'); });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  $$('.rv, .photo-strip, .cv, .t-big, .ftr').forEach(function (el) { io.observe(el); });

  /* ---------- horizontal services ---------- */
  var hz = $('.hz'), track = $('.hz-track'), hzNow = $('.hz-now'), hzBar = $('.hz-bar');
  var hzDistance = 0, hzOn = false;
  function sizeHz() {
    hzOn = window.innerWidth > 900 && window.innerHeight > 600;
    if (!hzOn) { hz.style.height = ''; track.style.removeProperty('--x'); return; }
    hzDistance = Math.max(0, track.scrollWidth - window.innerWidth);
    hz.style.height = (window.innerHeight + hzDistance) + 'px';
  }

  /* ---------- scroll-driven frame ---------- */
  var hdr = $('.hdr'), prog = $('.progress'), rings = $('.rings'), mq = $('.mq-track');
  var orbit = $('.orbit'), steps = $$('.step');
  var lastY = window.scrollY;

  function frame() {
    var y = window.scrollY, vh = window.innerHeight;

    prog.style.setProperty('--p', (y / Math.max(1, maxScroll())).toFixed(4));
    hdr.classList.toggle('solid', y > 40);
    hdr.classList.toggle('hide', y > lastY + 2 && y > vh * 0.8 && !(menu && menu.classList.contains('open')));
    if (y < lastY - 2) hdr.classList.remove('hide');
    lastY = y;

    if (!reduce) {
      rings.style.setProperty('--rot', (y * 0.08) + 'deg');
      if (orbit && y < vh * 1.2) orbit.style.translate = '0 ' + (y * 0.25) + 'px';
      if (mq) mq.style.setProperty('--mq', (-y * 0.4) + 'px');
    }

    // word-by-word statement
    if (words.length) {
      var r = statement.getBoundingClientRect();
      var p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
      var n = Math.round(p * words.length);
      for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < n);
    }

    // horizontal pin
    if (hzOn) {
      var hr = hz.getBoundingClientRect();
      var hp = clamp(-hr.top / Math.max(1, hzDistance), 0, 1);
      track.style.setProperty('--x', (-hp * hzDistance).toFixed(1) + 'px');
      hzBar.style.setProperty('--hp', hp.toFixed(4));
      hzNow.textContent = String(Math.min(8, 1 + Math.floor(hp * 8))).padStart(2, '0');
    }

    // stacked steps scale down as the next one slides over
    if (window.innerHeight > 600) for (var s = 0; s < steps.length - 1; s++) {
      var nextTop = steps[s + 1].getBoundingClientRect().top;
      var thisTop = steps[s].getBoundingClientRect().top;
      var cover = clamp(1 - (nextTop - thisTop) / (steps[s].offsetHeight + 40), 0, 1);
      steps[s].style.setProperty('--s', (1 - cover * 0.06).toFixed(4));
    }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; frame(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { sizeHz(); frame(); });
  window.addEventListener('orientationchange', function () { setTimeout(function () { sizeHz(); frame(); }, 300); });
  window.addEventListener('load', function () { sizeHz(); frame(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { sizeHz(); frame(); });
  sizeHz(); frame();

  /* ---------- pointer effects (desktop only) ---------- */
  if (finePointer && !reduce) {
    // hero parallax on the pills
    var hero = $('.hero');
    hero.addEventListener('pointermove', function (e) {
      var mx = (e.clientX / window.innerWidth - 0.5) * 30;
      var my = (e.clientY / window.innerHeight - 0.5) * 30;
      orbit.style.setProperty('--mx', mx.toFixed(1) + 'px');
      orbit.style.setProperty('--my', my.toFixed(1) + 'px');
    });

    // magnetic buttons
    $$('.magnet').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var b = el.getBoundingClientRect();
        var dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
        el.style.transform = 'translate(' + dx * 0.25 + 'px,' + dy * 0.35 + 'px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });

    // 3D tilt
    $$('.tilt').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var b = el.getBoundingClientRect();
        var px = (e.clientX - b.left) / b.width - 0.5, py = (e.clientY - b.top) / b.height - 0.5;
        el.style.setProperty('--tx', (px * 10).toFixed(2) + 'deg');
        el.style.setProperty('--ty', (-py * 10).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--tx', '0deg'); el.style.setProperty('--ty', '0deg');
      });
    });
  }

  /* ---------- quick message form -> email app ---------- */
  var form = $('#quick');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var note = $('.form-note', form), f = form.elements;
    var name = f['name'].value.trim();
    f['name'].setAttribute('aria-invalid', String(!name));
    if (!name) { note.textContent = 'Please add your name so we know who to reply to.'; f['name'].focus(); return; }
    var body = 'Hi, my name is ' + name + '.\n\n' +
      'I need: ' + f['service'].value + '\n' +
      (f['msg'].value.trim() ? '\n' + f['msg'].value.trim() + '\n' : '') +
      (f['phone'].value.trim() ? '\nYou can reach me on ' + f['phone'].value.trim() + '.' : '');
    var href = 'mailto:sgstationers@telkomsa.net?subject=' +
      encodeURIComponent(f['service'].value + ' enquiry from ' + name) + '&body=' + encodeURIComponent(body);
    note.textContent = 'Opening your email app…';
    window.location.href = href;
  });
})();
