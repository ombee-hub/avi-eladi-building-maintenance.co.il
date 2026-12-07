(function () {
  'use strict';

  var PHONE_INTL = '972585855678';

  // Header shadow on scroll
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile drawer
  var toggle = document.querySelector('.nav-toggle');
  var drawer = document.getElementById('drawer');
  var overlay = document.querySelector('.drawer-overlay');
  var closeBtn = document.querySelector('.drawer-close');
  function setDrawer(open) {
    document.body.classList.toggle('drawer-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    if (open) closeBtn.focus(); else toggle.focus({ preventScroll: true });
  }
  if (toggle && drawer) {
    toggle.addEventListener('click', function () { setDrawer(true); });
    closeBtn.addEventListener('click', function () { setDrawer(false); });
    overlay.addEventListener('click', function () { setDrawer(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('drawer-open')) setDrawer(false);
    });
  }

  // Services dropdown (header): button toggles, Esc / outside click closes
  document.querySelectorAll('.has-sub').forEach(function (item) {
    var btn = item.querySelector('.sub-toggle');
    if (!btn) return;
    function set(open) { item.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'סגירת תפריט השירותים' : 'פתיחת תפריט השירותים'); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!item.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (!item.contains(e.target)) set(false); });
    item.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); btn.focus(); } });
  });

  // Services list inside the mobile drawer
  document.querySelectorAll('.drawer-sub').forEach(function (sub) {
    var btn = sub.querySelector('.drawer-sub-toggle'), list = sub.querySelector('.drawer-sub-list');
    if (!btn || !list) return;
    btn.addEventListener('click', function () {
      var open = !sub.classList.contains('open');
      sub.classList.toggle('open', open);
      list.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'סגירת רשימת השירותים' : 'פתיחת רשימת השירותים');
    });
  });

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el, i) {
      el.style.transitionDelay = (el.parentElement.children.length > 2 ? (i % 3) * 80 : 0) + 'ms';
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Contact form → WhatsApp message
  var form = document.getElementById('contactForm');
  var note = document.getElementById('formNote');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var phone = form.phone.value.trim();
    var email = form.email ? form.email.value.trim() : '';
    var topic = form.topic ? form.topic.value : '';
    var address = form.address.value.trim();
    var units = form.units ? form.units.value.trim() : '';
    var msg = form.message.value.trim();

    var ok = true, firstBad = null;
    [
      ['name', name.length > 1],
      ['phone', /^\d{9,10}$/.test(phone.replace(/\D/g, ''))],
      ['email', !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)]
    ].forEach(function (pair) {
      var input = form[pair[0]];
      if (!input) return;
      input.closest('.field').classList.toggle('invalid', !pair[1]);
      input.setAttribute('aria-invalid', String(!pair[1]));
      if (!pair[1]) { ok = false; if (!firstBad) firstBad = input; }
    });
    // privacy consent (required, like the OMBee site)
    var consent = form.consent;
    if (consent) {
      var cOk = consent.checked;
      consent.closest(".field").classList.toggle("invalid", !cOk);
      consent.setAttribute("aria-invalid", String(!cOk));
      if (!cOk) { ok = false; if (!firstBad) firstBad = consent; }
    }
    if (!ok) {
      var labels = { name: "שם מלא", phone: "טלפון תקין (9–10 ספרות)", email: "דוא\"ל תקין", consent: "אישור מדיניות הפרטיות" };
      var bad = Array.prototype.map.call(form.querySelectorAll("[aria-invalid=\"true\"]"), function (el) { return labels[el.name]; }).filter(Boolean);
      note.textContent = "חסר: " + bad.join(", ") + ".";
      note.classList.add('error');
      firstBad.focus();
      return;
    }
    note.classList.remove('error');
    note.textContent = '';

    var text = 'שלום אבי, הגעתי מהאתר.\n' +
      (topic ? 'נושא: ' + topic + '\n' : '') +
      'שם: ' + name + '\n' +
      'טלפון: ' + phone +
      (email ? '\nדוא"ל: ' + email : '') +
      (address ? '\nכתובת הבניין: ' + address : '') +
      (units ? '\nמספר דירות: ' + units : '') +
      (msg ? '\nפרטים: ' + msg : '');

    window.open('https://wa.me/' + PHONE_INTL + '?text=' + encodeURIComponent(text), '_blank', 'noopener');

    // success state
    var success = document.getElementById('formSuccess');
    if (success) {
      form.classList.add('is-sent');
      success.hidden = false;
      success.setAttribute('tabindex', '-1');
      success.focus();
    } else {
      note.textContent = 'תודה! נפתח חלון וואטסאפ לשליחת ההודעה.';
    }
    form.reset();
  });

  if (form && form.consent) form.consent.addEventListener("change", function () {
    this.closest(".field").classList.remove("invalid");
    this.removeAttribute("aria-invalid");
  });

  var again = document.getElementById('formAgain');
  if (again && form) again.addEventListener('click', function () {
    form.classList.remove('is-sent');
    document.getElementById('formSuccess').hidden = true;
    form.name.focus();
  });

  // clear error state while typing
  if (form) ['name', 'phone', 'email'].forEach(function (n) {
    if (!form[n]) return;
    form[n].addEventListener('input', function () {
      this.closest('.field').classList.remove('invalid');
      this.removeAttribute('aria-invalid');
    });
  });

  // Stats count-up (years since founding stay current automatically)
  var nums = document.querySelectorAll('.st-n [data-to]');
  nums.forEach(function (el) {
    var since = +el.getAttribute('data-since');
    if (since) { var y = new Date().getFullYear() - since; el.setAttribute('data-to', y); el.textContent = y; }
  });
  // a number counting up is not motion, so it runs even with reduced-motion
  if (nums.length && 'IntersectionObserver' in window) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target, to = +el.getAttribute('data-to'), dur = 1800;
        var card = el.closest('.st-c'); if (card) card.classList.add('counting');
        countIO.unobserve(el);
        var t0 = Date.now();
        var timer = setInterval(function () {
          var p = Math.min((Date.now() - t0) / dur, 1);
          el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
          if (p >= 1) { clearInterval(timer); if (card) { card.classList.remove('counting'); card.classList.add('counted'); } }
        }, 30);
      });
    }, { threshold: 0.5 });
    nums.forEach(function (el) { el.textContent = '0'; countIO.observe(el); });
  }

  // Year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
