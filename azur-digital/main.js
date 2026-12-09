/* Barber Shop — main.js
   1. En-tête   2. Menu mobile   3. Vidéo   4. Ouvert / fermé
   5. Tarifs -> formulaire   6. Formulaire (démo)   7. Barre mobile */
(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-loaded')));
  document.getElementById('year').textContent = new Date().getFullYear();

  /* 1. En-tête transparent sur la vidéo, noir ensuite */
  const top = document.getElementById('top');
  const dock = document.querySelector('.dock');
  new IntersectionObserver(([e]) => {
    top.dataset.state = e.isIntersecting ? 'over' : 'solid';
    dock.hidden = e.isIntersecting;
  }, { rootMargin: `-${top.offsetHeight}px 0px 0px 0px` }).observe(hero);

  /* 2. Menu mobile */
  const menuBtn = document.querySelector('.menu-btn');
  const menu = document.getElementById('menu');
  const main = document.getElementById('contenu');
  const setMenu = (open) => {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.firstElementChild.textContent = open ? 'Fermer' : 'Menu';
    main.inert = open;
    document.body.style.overflow = open ? 'hidden' : '';
    top.dataset.state = open ? 'solid' : top.dataset.state;
    if (open) menu.querySelector('a').focus();
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

  /* 3. Vidéo : version portrait sur téléphone, rien si mouvement réduit ou économie de données */
  const video = document.querySelector('.hero__video');
  const pause = document.querySelector('.hero__pause');
  const saveData = navigator.connection && navigator.connection.saveData;
  if (video && !reduce && !saveData) {
    const portrait = matchMedia('(max-aspect-ratio: 4/5)').matches;
    video.src = portrait ? video.dataset.srcPortrait : video.dataset.src;
    let userPaused = false;
    video.addEventListener('playing', () => { pause.hidden = false; }, { once: true });
    video.addEventListener('error', () => video.remove());
    const run = (on) => (on && !userPaused ? video.play().catch(() => {}) : video.pause());
    new IntersectionObserver(([e]) => run(e.isIntersecting)).observe(hero);
    pause.addEventListener('click', () => {
      userPaused = !userPaused;
      pause.setAttribute('aria-pressed', String(userPaused));
      pause.textContent = userPaused ? 'Lecture' : 'Pause';
      run(!userPaused);
    });
  }

  /* 4. Ouvert / fermé, calculé depuis les horaires (heure de l'appareil) */
  const HOURS = { 0: null, 1: null, 2: [10, 19.5], 3: [10, 19.5], 4: [10, 20], 5: [10, 20], 6: [9, 18] };
  const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const hhmm = (h) => `${String(Math.floor(h)).padStart(2, '0')}h${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
  function status(now) {
    const day = now.getDay();
    const t = now.getHours() + now.getMinutes() / 60;
    const today = HOURS[day];
    if (today && t >= today[0] && t < today[1]) return { open: true, text: `Ouvert, ferme à ${hhmm(today[1])}` };
    if (today && t < today[0]) return { open: false, text: `Fermé, ouvre à ${hhmm(today[0])}` };
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7;
      if (HOURS[d]) return { open: false, text: `Fermé, ouvre ${i === 1 ? 'demain' : DAYS[d]} à ${hhmm(HOURS[d][0])}` };
    }
    return { open: false, text: 'Fermé' };
  }
  // Vérification rapide de la logique (lundi 2026-11-30, mardi 2026-12-01)
  console.assert(status(new Date(2026, 10, 30, 12)).text === 'Fermé, ouvre demain à 10h00', 'statut lundi');
  console.assert(status(new Date(2026, 11, 1, 12)).text === 'Ouvert, ferme à 19h30', 'statut mardi midi');
  console.assert(status(new Date(2026, 11, 5, 19)).text === 'Fermé, ouvre mardi à 10h00', 'statut samedi soir');

  const s = status(new Date());
  document.querySelectorAll('[data-status]').forEach((el) => { el.textContent = s.text; el.dataset.open = String(s.open); });
  const todayRow = document.querySelector(`.hours tr[data-day="${new Date().getDay()}"]`);
  if (todayRow) todayRow.classList.add('is-today');

  /* 5. Une ligne de tarif présélectionne la prestation */
  const form = document.getElementById('booking-form');
  const serviceSelect = document.getElementById('f-service');
  const rows = [...document.querySelectorAll('.board__row')];
  const markPicked = () => rows.forEach((r) => {
    const on = r.dataset.service === serviceSelect.value;
    r.classList.toggle('is-picked', on);
    r.setAttribute('aria-pressed', String(on));
  });
  rows.forEach((row) => row.addEventListener('click', () => {
    serviceSelect.value = row.dataset.service;
    serviceSelect.dispatchEvent(new Event('change'));
    document.getElementById('reserver').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(() => document.getElementById('f-name').focus({ preventScroll: true }), reduce ? 0 : 700);
  }));
  serviceSelect.addEventListener('change', markPicked);
  markPicked();

  /* 6. Formulaire : vérifié dans le navigateur, rien n'est envoyé (démo) */
  const dateInput = document.getElementById('f-date');
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  dateInput.min = iso(new Date());
  const statusEl = document.getElementById('form-status');
  const rules = {
    nom: (v) => (v.trim().length >= 2 ? '' : 'Indiquez votre nom.'),
    telephone: (v) => (v.replace(/\D/g, '').length >= 10 ? '' : 'Indiquez un numéro à 10 chiffres.'),
    service: (v) => (v ? '' : 'Choisissez une prestation.'),
    date: (v) => {
      if (!v) return 'Choisissez un jour.';
      if (v < dateInput.min) return 'Choisissez un jour à venir.';
      const d = new Date(`${v}T12:00`).getDay();
      return HOURS[d] ? '' : `Le salon est fermé le ${DAYS[d]}. Choisissez un autre jour.`;
    },
  };
  const check = (field) => {
    const msg = rules[field.name] ? rules[field.name](field.value) : '';
    field.setAttribute('aria-invalid', String(Boolean(msg)));
    const err = document.getElementById(field.getAttribute('aria-describedby'));
    if (err) err.textContent = msg;
    return !msg;
  };
  form.querySelectorAll('[aria-describedby]').forEach((f) => {
    f.addEventListener('blur', () => { if (f.value) check(f); });
    f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); });
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = [...form.querySelectorAll('[aria-describedby]')].filter((f) => !check(f));
    if (bad.length) {
      statusEl.dataset.type = 'error';
      statusEl.textContent = 'Vérifiez les champs signalés.';
      bad[0].focus();
      return;
    }
    const d = new Date(`${dateInput.value}T12:00`);
    statusEl.dataset.type = 'success';
    statusEl.textContent = `Demande notée : ${serviceSelect.value}, ${DAYS[d.getDay()]} ${d.getDate()}. Site de démonstration : rien n'a été envoyé.`;
    form.reset();
    markPicked();
    form.querySelectorAll('[aria-invalid]').forEach((f) => f.removeAttribute('aria-invalid'));
  });
})();
