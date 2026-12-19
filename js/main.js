/* Portafolio JECQ · v2 — idioma, menú y aparición al hacer scroll. Sin librerías. */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');

  /* ---------- Idioma (ES/EN) ----------
     Cada texto se escribe en español en el HTML y lleva su traducción en data-en.
     Atributos traducibles: data-en-alt, data-en-aria, data-en-content (meta). */
  var CV = { es: 'assets/cv-2026-es.pdf', en: 'assets/cv-2026-en.pdf' };
  var TITLE = {
    es: 'José Emanuel Cavazos Quintanilla — STEM & Liderazgo',
    en: 'José Emanuel Cavazos Quintanilla — STEM & Leadership'
  };

  function remember(el, key, value) {
    if (el.dataset[key] === undefined) el.dataset[key] = value || '';
  }

  function applyLang(lang) {
    root.lang = lang;
    document.querySelectorAll('[data-en]').forEach(function (el) {
      remember(el, 'es', el.innerHTML);
      el.innerHTML = lang === 'es' ? el.dataset.es : el.dataset.en;
    });
    document.querySelectorAll('[data-en-alt]').forEach(function (el) {
      remember(el, 'esAlt', el.getAttribute('alt'));
      el.setAttribute('alt', lang === 'es' ? el.dataset.esAlt : el.dataset.enAlt);
    });
    document.querySelectorAll('[data-en-aria]').forEach(function (el) {
      remember(el, 'esAria', el.getAttribute('aria-label'));
      el.setAttribute('aria-label', lang === 'es' ? el.dataset.esAria : el.dataset.enAria);
    });
    document.querySelectorAll('[data-en-content]').forEach(function (el) {
      remember(el, 'esContent', el.getAttribute('content'));
      el.setAttribute('content', lang === 'es' ? el.dataset.esContent : el.dataset.enContent);
    });
    document.querySelectorAll('[data-cv]').forEach(function (a) { a.href = CV[lang]; });
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });
    document.title = TITLE[lang];
    try { localStorage.setItem('lang', lang); } catch (e) {}
  }

  var start = 'es';
  try {
    var saved = localStorage.getItem('lang');
    start = saved || ((navigator.language || '').toLowerCase().indexOf('es') === 0 ? 'es' : 'en');
  } catch (e) {}
  applyLang(start);
  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.dataset.lang); });
  });

  /* ---------- Menú en pantallas chicas ---------- */
  var menuBtn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('is-open') && !e.target.closest('.nav')) setMenu(false);
    });
  }

  /* ---------- Aparición suave (respeta prefers-reduced-motion vía CSS) ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }
})();
