/* Portafolio JECQ · v2.1 — idioma, menús, animaciones, galerías y ventanas. Sin librerías. */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Título de portada letra por letra ---------- */
  $$('.split').forEach(function (el) {
    var c = 0;
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (w) {
      return '<span class="word" aria-hidden="true" style="display:inline-block;white-space:nowrap">' +
        w.split('').map(function (ch) {
          var safe = ch.replace('&', '&amp;').replace('<', '&lt;');
          return '<span class="ch" style="--c:' + (c++) + '">' + safe + '</span>';
        }).join('') + '</span>';
    }).join(' ');
  });

  /* ---------- Menú fijo (copia del menú de la portada) ---------- */
  var heroNav = $('.hero .nav');
  var topbar = document.createElement('div');
  topbar.className = 'topbar on-dark';
  var topNav = heroNav.cloneNode(true);
  topNav.querySelector('.nav-links').id = 'menu-top';
  topNav.querySelector('.menu-btn').setAttribute('aria-controls', 'menu-top');
  topNav.setAttribute('aria-label', 'Principal (fijo)');
  topNav.setAttribute('data-en-aria', 'Main (sticky)');
  topbar.appendChild(topNav);
  var progress = document.createElement('div');
  progress.className = 'progress';
  progress.setAttribute('aria-hidden', 'true');
  topbar.appendChild(progress);
  topbar.setAttribute('inert', '');
  document.body.insertBefore(topbar, document.body.firstChild.nextSibling);

  /* ---------- Idioma (ES/EN) ----------
     Cada texto va en español en el HTML con su traducción en data-en.
     Atributos traducibles: data-en-alt, data-en-aria, data-en-content (meta). */
  var CV = { es: 'assets/cv-2026-es.pdf', en: 'assets/cv-2026-en.pdf' };
  var TITLE = {
    es: 'José Emanuel Cavazos Quintanilla — STEM & Liderazgo',
    en: 'José Emanuel Cavazos Quintanilla — STEM & Leadership'
  };
  var UI = {
    es: { copied: 'Correo copiado ✓', copyFail: 'No se pudo copiar', of: 'de' },
    en: { copied: 'Email copied ✓', copyFail: "Couldn't copy", of: 'of' }
  };
  var lang = 'es';

  function remember(el, key, value) {
    if (el.dataset[key] === undefined) el.dataset[key] = value || '';
  }
  function applyLang(l) {
    lang = l;
    root.lang = l;
    $$('[data-en]').forEach(function (el) {
      remember(el, 'es', el.innerHTML);
      el.innerHTML = l === 'es' ? el.dataset.es : el.dataset.en;
    });
    $$('[data-en-alt]').forEach(function (el) {
      remember(el, 'esAlt', el.getAttribute('alt'));
      el.setAttribute('alt', l === 'es' ? el.dataset.esAlt : el.dataset.enAlt);
    });
    $$('[data-en-aria]').forEach(function (el) {
      remember(el, 'esAria', el.getAttribute('aria-label'));
      el.setAttribute('aria-label', l === 'es' ? el.dataset.esAria : el.dataset.enAria);
    });
    $$('[data-en-content]').forEach(function (el) {
      remember(el, 'esContent', el.getAttribute('content'));
      el.setAttribute('content', l === 'es' ? el.dataset.esContent : el.dataset.enContent);
    });
    $$('[data-cv]').forEach(function (a) { a.href = CV[l]; });
    $$('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === l));
    });
    document.title = TITLE[l];
    try { localStorage.setItem('lang', l); } catch (e) {}
  }
  var start = 'es';
  try {
    var saved = localStorage.getItem('lang');
    start = saved || ((navigator.language || '').toLowerCase().indexOf('es') === 0 ? 'es' : 'en');
  } catch (e) {}
  applyLang(start);
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.lang button');
    if (b) applyLang(b.dataset.lang);
  });

  /* ---------- Menús en pantallas chicas (portada y fijo) ---------- */
  function setMenu(nav, open) {
    var btn = nav.querySelector('.menu-btn');
    btn.setAttribute('aria-expanded', String(open));
    nav.querySelector('.nav-links').classList.toggle('is-open', open);
  }
  function closeAllMenus() { [heroNav, topNav].forEach(function (n) { setMenu(n, false); }); }
  [heroNav, topNav].forEach(function (nav) {
    nav.querySelector('.menu-btn').addEventListener('click', function () {
      setMenu(nav, this.getAttribute('aria-expanded') !== 'true');
    });
    nav.querySelector('.nav-links').addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(nav, false);
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.nav')) closeAllMenus(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    [heroNav, topNav].forEach(function (nav) {
      if (nav.querySelector('.nav-links').classList.contains('is-open')) {
        setMenu(nav, false);
        nav.querySelector('.menu-btn').focus();
      }
    });
  });

  /* ---------- Mostrar menú fijo, barra de progreso y botón de volver arriba ---------- */
  var hero = $('.hero');
  var toTop = $('.to-top');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    var past = y > hero.offsetHeight - 80;
    if (topbar.classList.contains('is-shown') !== past) {
      topbar.classList.toggle('is-shown', past);
      if (past) topbar.removeAttribute('inert'); else { topbar.setAttribute('inert', ''); setMenu(topNav, false); }
    }
    toTop.classList.toggle('is-shown', y > window.innerHeight * 1.2);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- Sección activa en el menú ---------- */
  var sectionIds = ['sobre-mi', 'liderazgo', 'robotica', 'proyectos', 'habilidades', 'personal', 'frases', 'contacto'];
  var sections = sectionIds.map(function (id) { return document.getElementById(id); }).filter(Boolean);
  function markActive(id) {
    $$('.nav-links a').forEach(function (a) {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) markActive(en.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Aparición en cascada ---------- */
  var items = $$('.reveal');
  items.forEach(function (el) {
    var siblings = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.classList.contains('reveal'); });
    var i = siblings.indexOf(el);
    if (i > 0) el.style.setProperty('--d', Math.min(i, 6) * 90 + 'ms');
  });
  function settle(el) {
    // Al terminar la aparición, la tarjeta vuelve a sus transiciones normales (hover rápido).
    setTimeout(function () {
      el.classList.remove('reveal', 'is-in');
      el.style.removeProperty('--d');
    }, 1300);
  }
  if ('IntersectionObserver' in window && !reduced.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); settle(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.remove('reveal'); });
  }

  /* ---------- Bloque «Cada vez. Cada partido.»: la foto se acerca al aparecer ---------- */
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); so.unobserve(en.target); } });
    }, { threshold: 0.2 });
    $$('.statement').forEach(function (el) { so.observe(el); });
  }

  /* ---------- Contadores ---------- */
  var counters = $$('[data-count]');
  function runCounter(el) {
    var target = +el.dataset.count;
    var suffix = el.dataset.suffix || '';
    if (reduced.matches) { el.textContent = target + suffix; return; }
    var dur = target > 100 ? 1600 : 900;
    var t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0';
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && !reduced.matches) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { el.textContent = '0'; co.observe(el); });
  }

  /* ---------- Toast ---------- */
  var toast = $('.toast');
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-shown'); }, 2200);
  }

  /* ---------- Copiar correo ---------- */
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.dataset.copy;
      var done = function () { showToast(UI[lang].copied); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else { fallback(); }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        showToast(ok ? UI[lang].copied : UI[lang].copyFail);
      }
    });
  });

  /* ---------- Ventanas ---------- */
  var canDialog = typeof HTMLDialogElement === 'function';
  function openModal(d) { if (canDialog && !d.open) d.showModal(); }
  $$('.modal').forEach(function (d) {
    d.addEventListener('click', function (e) {
      if (e.target === d || e.target.closest('[data-close]')) d.close();
    });
  });

  /* Videos: el iframe se crea solo al abrir y se borra al cerrar (no pesa al cargar la página). */
  var videoModal = $('#video-modal');
  var videoFrame = $('.video-frame', videoModal);
  $$('[data-video]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!canDialog) return; // sin soporte: abre YouTube normal
      e.preventDefault();
      var label = a.textContent.replace('▶', '').trim();
      videoFrame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + a.dataset.video +
        '?autoplay=1&rel=0" title="' + label + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
      $('.label', videoModal).textContent = label;
      openModal(videoModal);
    });
  });
  if (videoModal) videoModal.addEventListener('close', function () { videoFrame.innerHTML = ''; });

  /* Visor de fotos con flechas, teclado y deslizar. */
  var photoModal = $('#photo-modal');
  var stageImg = $('.photo-stage img', photoModal);
  var stageCap = $('.photo-stage figcaption', photoModal);
  var countEl = $('.photo-count', photoModal);
  var prevBtn = $('.photo-prev', photoModal);
  var nextBtn = $('.photo-next', photoModal);
  var group = [], index = 0;

  function fullSrc(img) {
    if (img.dataset.full) return img.dataset.full;
    var src = img.currentSrc || img.src;
    return src.replace(/-640\.(jpg|webp)$/, '-1200.webp');
  }
  function groupOf(img) {
    var g = img.closest('[data-gallery]') || img.closest('section, header');
    return $$('img.zoomable', g);
  }
  function show(i) {
    index = (i + group.length) % group.length;
    var img = group[index];
    stageImg.src = fullSrc(img);
    stageImg.alt = img.alt;
    var fig = img.closest('figure');
    var cap = fig && fig.querySelector('figcaption');
    stageCap.textContent = cap ? cap.textContent : img.alt;
    countEl.textContent = group.length > 1 ? (index + 1) + ' ' + UI[lang].of + ' ' + group.length : '';
    prevBtn.hidden = nextBtn.hidden = group.length < 2;
    // Precarga la siguiente
    if (group.length > 1) { var pre = new Image(); pre.src = fullSrc(group[(index + 1) % group.length]); }
  }
  $$('main img, .hero-photo img').forEach(function (img) {
    if (img.classList.contains('no-zoom')) return;
    img.classList.add('zoomable');
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
  });
  function openPhoto(img) {
    if (!canDialog) return;
    group = groupOf(img);
    show(group.indexOf(img));
    openModal(photoModal);
  }
  document.addEventListener('click', function (e) {
    var img = e.target.closest('img.zoomable');
    if (img && !img.closest('.strip.was-dragged')) openPhoto(img);
  });
  document.addEventListener('keydown', function (e) {
    var img = e.target.closest && e.target.closest('img.zoomable');
    if (img && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPhoto(img); }
    if (photoModal.open) {
      if (e.key === 'ArrowRight') show(index + 1);
      if (e.key === 'ArrowLeft') show(index - 1);
    }
  });
  prevBtn.addEventListener('click', function () { show(index - 1); });
  nextBtn.addEventListener('click', function () { show(index + 1); });
  var touchX = null;
  photoModal.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  photoModal.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50 && group.length > 1) show(index + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- Galerías: flechas y arrastrar con el mouse ---------- */
  $$('.strip').forEach(function (strip) {
    var head = strip.previousElementSibling;
    var btns = head ? $$('.strip-btn', head) : [];
    function stepSize() {
      var item = strip.querySelector('.strip-item');
      return item ? item.getBoundingClientRect().width + 24 : 300;
    }
    function update() {
      var max = strip.scrollWidth - strip.clientWidth - 2;
      btns.forEach(function (b) {
        b.disabled = (+b.dataset.dir < 0 && strip.scrollLeft <= 2) || (+b.dataset.dir > 0 && strip.scrollLeft >= max);
      });
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        strip.scrollBy({ left: +b.dataset.dir * stepSize(), behavior: reduced.matches ? 'auto' : 'smooth' });
      });
    });
    strip.addEventListener('scroll', function () { requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    update();

    var down = false, startX = 0, startScroll = 0, moved = 0;
    strip.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = 0; startX = e.clientX; startScroll = strip.scrollLeft;
      strip.classList.remove('was-dragged');
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 5) { strip.classList.add('is-dragging'); strip.scrollLeft = startScroll - dx; }
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false;
      strip.classList.remove('is-dragging');
      if (moved > 5) {
        strip.classList.add('was-dragged');
        setTimeout(function () { strip.classList.remove('was-dragged'); }, 0);
      }
    });
    strip.addEventListener('dragstart', function (e) { e.preventDefault(); });
    strip.addEventListener('keydown', function (e) {
      if (e.target !== strip) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); strip.scrollBy({ left: stepSize() }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); strip.scrollBy({ left: -stepSize() }); }
    });
  });
})();
