/* Russel's DSTV — small, dependency-free behaviours */
(function () {
  'use strict';

  /* ---------- Sticky header shadow ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('is-stuck', window.scrollY > 4); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- Hero carousel ---------- */
  var slides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.hero-dots [data-goto]'));
  var pauseBtn = document.querySelector('.hero-pause');
  var current = 0, timer = null, playing = true;
  var INTERVAL = 7000;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach(function (s, idx) {
      var active = idx === current;
      s.hidden = !active;
      s.classList.toggle('is-active', active);
    });
    dots.forEach(function (d, idx) { d.setAttribute('aria-selected', String(idx === current)); });
  }
  function start() {
    if (reduceMotion || slides.length < 2) return;
    stop();
    timer = setInterval(function () { show(current + 1); }, INTERVAL);
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }

  dots.forEach(function (d) {
    d.addEventListener('click', function () {
      show(Number(d.getAttribute('data-goto')));
      if (playing) start();
    });
  });
  if (pauseBtn) {
    if (reduceMotion) { playing = false; pauseBtn.setAttribute('data-state', 'paused'); pauseBtn.setAttribute('aria-label', 'Play carousel'); }
    pauseBtn.addEventListener('click', function () {
      playing = !playing;
      pauseBtn.setAttribute('data-state', playing ? 'playing' : 'paused');
      pauseBtn.setAttribute('aria-label', playing ? 'Pause carousel' : 'Play carousel');
      playing ? start() : stop();
    });
  }
  var hero = document.querySelector('.hero');
  if (hero) {
    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', function () { if (playing) start(); });
    hero.addEventListener('focusin', stop);
    hero.addEventListener('focusout', function () { if (playing) start(); });
  }
  document.addEventListener('visibilitychange', function () {
    document.hidden ? stop() : (playing && start());
  });
  if (slides.length) { show(0); start(); }

  /* ---------- Quote form → WhatsApp / email ---------- */
  var PHONE = '27834369135';
  var EMAIL = 'russelsdstvinstallations@gmail.com';
  var form = document.getElementById('quote-form');
  var errorEl = document.getElementById('form-error');
  var sendVia = 'whatsapp';

  if (form) {
    form.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-send]');
      if (btn) sendVia = btn.getAttribute('data-send');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.name.value.trim();
      var phone = form.phone.value.trim();
      var service = form.service.value;
      var area = form.area.value.trim();
      var message = form.message.value.trim();

      var invalid = false;
      [['name', name], ['phone', phone], ['service', service]].forEach(function (pair) {
        var bad = !pair[1];
        form[pair[0]].setAttribute('aria-invalid', String(bad));
        if (bad) invalid = true;
      });
      errorEl.hidden = !invalid;
      if (invalid) { form.querySelector('[aria-invalid="true"]').focus(); return; }

      var lines = [
        'Hi Russel, I\'d like a quote.',
        'Name: ' + name,
        'Phone: ' + phone,
        'Service: ' + service,
        area ? 'Area: ' + area : null,
        message ? 'Details: ' + message : null
      ].filter(Boolean);

      if (sendVia === 'email') {
        var subject = 'Quote request: ' + service;
        window.location.assign('mailto:' + EMAIL +
          '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(lines.join('\n')));
      } else {
        window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
      }
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
