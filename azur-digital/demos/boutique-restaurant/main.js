/* Boutique Restaurant — démo
   Toutes les animations n'agissent que sur transform et opacity,
   regroupées dans une seule boucle requestAnimationFrame. */
(() => {
  'use strict';

  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduce = reduceMQ.matches;
  reduceMQ.addEventListener?.('change', e => { reduce = e.matches; resetMotion(); });
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  /* ---------- Séquence d'entrée ---------- */
  requestAnimationFrame(() => document.documentElement.classList.add('is-loaded'));

  /* ---------- Apparition des images au défilement ----------
     Chaque image/carte part de opacity 0, translate 26px, scale .96.
     Les éléments qui entrent ensemble dans une même grille reçoivent
     un décalage de 100 ms chacun (effet cascade). */
  const revealEls = [...document.querySelectorAll('[data-reveal]')];
  if (!reduce && 'IntersectionObserver' in window && revealEls.length) {
    document.documentElement.classList.add('js-reveal');
    const STAGGER = 100, MAX_DELAY = 500;
    const revealIO = new IntersectionObserver(entries => {
      const groups = new Map();
      entries
        .filter(en => en.isIntersecting)
        .sort((a, b) => (a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1)
        .forEach(en => {
          const parent = en.target.parentElement;
          const i = groups.get(parent) || 0;
          groups.set(parent, i + 1);
          en.target.style.setProperty('--reveal-delay', `${Math.min(i * STAGGER, MAX_DELAY)}ms`);
          en.target.classList.add('is-visible');
          revealIO.unobserve(en.target);
          // retire le délai une fois apparu pour ne pas retarder d'autres transitions
          setTimeout(() => en.target.style.removeProperty('--reveal-delay'), 1800);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(el => revealIO.observe(el));
  }

  /* ---------- Images : secours si une photo ne se charge pas ---------- */
  const FALLBACKS = [
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=900&q=70&fm=webp&fit=crop',
    'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=900&q=70&fm=webp&fit=crop',
    'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=900&q=70&fm=webp&fit=crop',
  ];
  let fbIndex = 0;
  function handleBroken(img) {
    if (!img.dataset.retried) {
      img.dataset.retried = '1';
      img.removeAttribute('srcset');
      img.src = FALLBACKS[fbIndex++ % FALLBACKS.length];
    } else {
      img.closest('.media, .hero__slide')?.classList.add('is-broken');
    }
  }
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => handleBroken(img));
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) handleBroken(img);
  });

  /* ---------- Navigation ---------- */
  const nav = document.getElementById('nav');
  const toggle = nav.querySelector('.nav__toggle');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('.nav__links a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- Hero : diaporama en fondu ---------- */
  const slides = [...document.querySelectorAll('.hero__slide')];
  const dots = [...document.querySelectorAll('.hero__dots button')];
  let current = 0, timer = null;
  const SLIDE_MS = 6500;

  function show(i) {
    slides[current].classList.remove('is-active');
    dots[current]?.setAttribute('aria-selected', 'false');
    current = (i + slides.length) % slides.length;
    // relance l'animation de zoom sur l'image qui apparaît
    const img = slides[current].querySelector('img');
    img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
    slides[current].classList.add('is-active');
    const dot = dots[current];
    if (dot) { dot.setAttribute('aria-selected', 'true'); dot.style.display = 'none'; void dot.offsetWidth; dot.style.display = ''; }
  }
  function play() { clearInterval(timer); timer = setInterval(() => show(current + 1), SLIDE_MS); }
  dots.forEach((d, i) => d.addEventListener('click', () => { show(i); play(); }));
  play();
  document.addEventListener('visibilitychange', () => document.hidden ? clearInterval(timer) : play());

  /* ---------- État partagé pour la boucle ---------- */
  const heroMedia = document.querySelector('[data-hero-media]');
  const heroContent = document.querySelector('[data-hero-content]');
  const hero = document.querySelector('.hero');
  const collage = document.querySelector('[data-collage]');
  const layers = collage ? [...collage.querySelectorAll('[data-depth]')] : [];

  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };   // -1..1, lissé
  let scrollY = window.scrollY, vh = window.innerHeight;
  const visible = { hero: true, collage: false };

  window.addEventListener('pointermove', e => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    kick();
  }, { passive: true });
  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
    nav.classList.toggle('is-solid', scrollY > vh * 0.6);
    kick();
  }, { passive: true });
  window.addEventListener('resize', () => { vh = window.innerHeight; kick(); }, { passive: true });
  nav.classList.toggle('is-solid', scrollY > vh * 0.6);

  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { visible[en.target.dataset.watch] = en.isIntersecting; });
    kick();
  }, { rootMargin: '10% 0px' });
  hero.dataset.watch = 'hero'; io.observe(hero);
  if (collage) { collage.dataset.watch = 'collage'; io.observe(collage); }

  /* ---------- Boucle rAF unique ---------- */
  let rafId = 0, idleFrames = 0;
  function kick() { idleFrames = 0; if (!rafId && !reduce) rafId = requestAnimationFrame(frame); }

  function frame(t) {
    rafId = 0;
    const px = pointer.sx, py = pointer.sy;
    pointer.sx = lerp(pointer.sx, finePointer ? pointer.x : 0, 0.07);
    pointer.sy = lerp(pointer.sy, finePointer ? pointer.y : 0, 0.07);
    const moving = Math.abs(pointer.sx - px) + Math.abs(pointer.sy - py) > 0.0005;

    // Hero : parallaxe sur deux plans (image lente, texte plus rapide)
    if (visible.hero) {
      const s = Math.min(scrollY, vh);
      heroMedia.style.transform =
        `translate3d(${(-pointer.sx * 14).toFixed(2)}px, ${(s * 0.32 - pointer.sy * 10).toFixed(2)}px, 0)`;
      heroContent.style.transform =
        `translate3d(${(pointer.sx * 8).toFixed(2)}px, ${(s * -0.14 + pointer.sy * 5).toFixed(2)}px, 0)`;
      heroContent.style.opacity = (1 - clamp(s / (vh * 0.75), 0, 1)).toFixed(3);
    }

    // Collage : profondeur au défilement
    if (visible.collage && layers.length) {
      const r = collage.getBoundingClientRect();
      const progress = (r.top + r.height / 2 - vh / 2) / vh; // ~ -1..1
      for (const el of layers) {
        const d = parseFloat(el.dataset.depth);
        el.style.transform = `translate3d(0, ${(progress * d * 70).toFixed(2)}px, 0)`;   // faible : ne rouvre pas d'écarts entre les photos
      }
    }

    // La boucle s'arrête au repos
    if (moving || idleFrames++ < 30) rafId = requestAnimationFrame(frame);
  }

  function resetMotion() {
    cancelAnimationFrame(rafId); rafId = 0;
    if (reduce) {
      [heroMedia, heroContent, ...layers].forEach(el => el && (el.style.transform = ''));
      heroContent.style.opacity = '';
    } else kick();
  }
  kick();

  /* ---------- Cartes de plats : inclinaison 3D au survol ---------- */
  if (finePointer) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      const inner = card.querySelector('.plat__inner');
      const img = card.querySelector('.plat__img');
      let target = { x: 0, y: 0 }, cur = { x: 0, y: 0 }, raf = 0, rect = null;

      const step = () => {
        cur.x = lerp(cur.x, target.x, 0.14);
        cur.y = lerp(cur.y, target.y, 0.14);
        inner.style.transform = `rotateX(${(-cur.y * 9).toFixed(2)}deg) rotateY(${(cur.x * 11).toFixed(2)}deg) translateZ(0)`;
        img.style.setProperty('--gx', `${(cur.x * 30).toFixed(1)}%`);
        img.style.setProperty('--gy', `${(cur.y * 30).toFixed(1)}%`);
        raf = (Math.abs(cur.x - target.x) + Math.abs(cur.y - target.y) > 0.001) ? requestAnimationFrame(step) : 0;
      };
      card.addEventListener('pointerenter', () => { if (reduce) return; rect = card.getBoundingClientRect(); card.classList.add('is-tilting'); });
      card.addEventListener('pointermove', e => {
        if (reduce || !rect) return;
        target.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        target.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        if (!raf) raf = requestAnimationFrame(step);
      });
      card.addEventListener('pointerleave', () => {
        cancelAnimationFrame(raf); raf = 0; rect = null;
        card.classList.remove('is-tilting');
        target = { x: 0, y: 0 }; cur = { x: 0, y: 0 };
        inner.style.transform = ''; // la transition CSS ramène la carte à plat
      });
    });
  }

  /* ---------- Réservation ---------- */
  const form = document.getElementById('resa-form');
  const card = document.querySelector('[data-flip]');
  const back = card.querySelector('.resa__side--back');
  const front = card.querySelector('.resa__side--front');
  const summary = document.getElementById('resa-summary');
  const dateInput = form.elements.date;
  const guestsOut = document.getElementById('f-guests');
  let guests = 2;
  const MIN_G = 1, MAX_G = 12;

  const pad = n => String(n).padStart(2, '0');
  const toISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const maxDate = new Date(today); maxDate.setMonth(maxDate.getMonth() + 3);
  dateInput.min = toISO(today);
  dateInput.max = toISO(maxDate);

  const stepBtns = form.querySelectorAll('[data-step]');
  function renderGuests() {
    guestsOut.textContent = guests;
    stepBtns[0].disabled = guests <= MIN_G;
    stepBtns[1].disabled = guests >= MAX_G;
    guestsOut.classList.remove('bump'); void guestsOut.offsetWidth; guestsOut.classList.add('bump');
  }
  stepBtns.forEach(b => b.addEventListener('click', () => {
    guests = clamp(guests + Number(b.dataset.step), MIN_G, MAX_G);
    renderGuests();
  }));
  renderGuests();

  const parseDate = v => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };

  function validate(field) {
    const el = form.elements[field];
    const v = el.value.trim();
    let msg = '';
    if (field === 'name') {
      if (!v) msg = 'Indiquez votre nom pour que nous puissions vous accueillir.';
      else if (v.length < 2) msg = 'Le nom doit contenir au moins 2 caractères.';
    }
    if (field === 'date') {
      if (!v) msg = 'Choisissez une date.';
      else {
        const d = parseDate(v);
        if (d < today) msg = 'Cette date est passée. Choisissez aujourd\'hui ou plus tard.';
        else if (d > maxDate) msg = 'Les réservations ouvrent trois mois à l\'avance.';
        else if (d.getDay() === 1) msg = 'Nous sommes fermés le lundi. Choisissez un autre jour.';
      }
    }
    if (field === 'time') {
      if (!v) msg = 'Choisissez une heure.';
      else if (form.elements.date.value) {
        const d = parseDate(form.elements.date.value);
        const hour = parseInt(v, 10);
        if (d.getDay() === 0 && hour >= 19) msg = 'Le dimanche, nous servons uniquement le midi.';
        else if (toISO(d) === toISO(new Date())) {
          const now = new Date();
          const [h, m] = v.split(':').map(Number);
          if (h * 60 + m <= now.getHours() * 60 + now.getMinutes() + 30) msg = 'Cette heure est trop proche. Choisissez un créneau au moins 30 minutes plus tard.';
        }
      }
    }
    const wrap = el.closest('.field');
    wrap.classList.toggle('is-invalid', !!msg);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    const err = document.getElementById('e-' + field);
    err.textContent = msg;
    if (msg) el.setAttribute('aria-describedby', err.id); else el.removeAttribute('aria-describedby');
    return !msg;
  }

  ['name', 'date', 'time'].forEach(f => {
    const el = form.elements[f];
    el.addEventListener('blur', () => { if (el.value) validate(f); });
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('is-invalid')) validate(f); });
    el.addEventListener('change', () => { validate(f); if (f === 'date' && form.elements.time.value) validate('time'); });
  });

  const fmtDate = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const results = ['name', 'date', 'time'].map(validate);
    if (results.includes(false)) {
      const firstBad = form.querySelector('.is-invalid input, .is-invalid select');
      firstBad?.focus();
      return;
    }
    const name = form.elements.name.value.trim();
    const d = parseDate(form.elements.date.value);
    const time = form.elements.time.value.replace(':00', ' h').replace(':', ' h ');
    const msg = form.elements.message.value.trim();
    summary.innerHTML =
      `Merci ${esc(name)}. Une table pour <strong>${guests} ${guests > 1 ? 'personnes' : 'personne'}</strong> vous attend le <strong>${fmtDate.format(d)}</strong> à <strong>${time}</strong>.` +
      (msg ? `<br>Nous avons noté votre message.` : '');
    card.classList.add('is-flipped');
    front.setAttribute('aria-hidden', 'true');
    front.inert = true;
    back.removeAttribute('aria-hidden');
    back.inert = false;
    setTimeout(() => back.focus({ preventScroll: true }), reduce ? 0 : 700);
  });

  document.getElementById('resa-again').addEventListener('click', () => {
    form.reset();
    guests = 2; renderGuests();
    form.querySelectorAll('.is-invalid').forEach(f => f.classList.remove('is-invalid'));
    form.querySelectorAll('.field__error').forEach(p => (p.textContent = ''));
    card.classList.remove('is-flipped');
    back.setAttribute('aria-hidden', 'true');
    back.inert = true;
    front.removeAttribute('aria-hidden');
    front.inert = false;
    setTimeout(() => form.elements.name.focus({ preventScroll: true }), reduce ? 0 : 500);
  });
  back.setAttribute('aria-hidden', 'true');
  back.inert = true;
})();
