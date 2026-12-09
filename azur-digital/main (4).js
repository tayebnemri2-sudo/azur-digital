/* =============================================================
   Kyan Digital — main.js
   Script classique en "defer" : exécuté après la lecture du HTML.

   Ordre de chargement (performance) :
   1. HTML + CSS                       → page lisible immédiatement
   2. En-tête, menu, GSAP              → dès l'exécution du script

   Sommaire
   1. Préférences & état partagé
   2. En-tête
   2b. Défilement fluide (Lenis)
   3. Défilement doux des liens internes
   4. Menu mobile
   9. Frise de la méthode
   9b. Formulaire de contact
   10. Ardoise de l'accueil
   11. Démarrage
   ============================================================= */

(() => {
  'use strict';

  /* -----------------------------------------------------------
     1. PRÉFÉRENCES & ÉTAT PARTAGÉ
     ----------------------------------------------------------- */
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');
  let lenis = null;   // défilement doux (créé dans initSmoothScroll)


  /* -----------------------------------------------------------
     2. EN-TÊTE
     Un filet apparaît sous l'en-tête dès qu'on quitte le haut de page.
     IntersectionObserver : aucun calcul pendant le défilement.
     ----------------------------------------------------------- */
  function initHeader() {
    const header = document.querySelector('.site-header');
    if (!header || !hero || !('IntersectionObserver' in window)) return;

    // Sentinelle placée 40 px sous le haut de la page : elle sort de l'écran
    // dès qu'on a défilé de 40 px → le filet sous l'en-tête apparaît.
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:40px;left:0;width:1px;height:1px;pointer-events:none;';
    hero.prepend(sentinel);

    new IntersectionObserver(([entry]) => {
      header.dataset.state = entry.isIntersecting ? 'top' : 'scrolled';
    }).observe(sentinel);
  }


  /* -----------------------------------------------------------
     2b. DÉFILEMENT FLUIDE (Lenis, rythmé par GSAP)
     Molette / pavé tactile adoucis ; le tactile mobile reste natif.
     ----------------------------------------------------------- */
  function initSmoothScroll() {
    const { Lenis } = window;
    if (reducedMotion || !Lenis) return;
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }


  /* -----------------------------------------------------------
     3. DÉFILEMENT DOUX DES LIENS INTERNES
     (pas de scroll-behavior: smooth en CSS : il se battrait avec Lenis)
     ----------------------------------------------------------- */
  function initSmoothAnchors() {
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const id = decodeURIComponent(link.getAttribute('href').slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target) return;                      // section pas encore créée : comportement normal

      event.preventDefault();
      if (lenis) lenis.scrollTo(target, { duration: 0.8 });
      else target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      history.pushState(null, '', `#${id}`);
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  }


  /* -----------------------------------------------------------
     4. MENU MOBILE
     ----------------------------------------------------------- */
  function initMobileMenu() {
    const toggle = document.querySelector('.menu-toggle');
    const menu = document.getElementById('mobile-menu');
    const main = document.getElementById('contenu');
    if (!toggle || !menu) return;
    const label = toggle.querySelector('.visually-hidden');

    const open = () => {
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.add('is-open'));
      toggle.setAttribute('aria-expanded', 'true');
      if (label) label.textContent = 'Fermer le menu';
      document.body.classList.add('menu-open');
      if (lenis) lenis.stop();
      if (main) main.inert = true;
      const first = menu.querySelector('a');
      if (first) first.focus();
    };
    const close = ({ restoreFocus = true } = {}) => {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      if (label) label.textContent = 'Menu';
      document.body.classList.remove('menu-open');
      if (lenis) lenis.start();
      if (main) main.inert = false;
      window.setTimeout(() => { menu.hidden = true; }, reducedMotion ? 0 : 400);
      if (restoreFocus) toggle.focus();
    };

    toggle.addEventListener('click', () => (toggle.getAttribute('aria-expanded') === 'true' ? close() : open()));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) close({ restoreFocus: false }); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') close();
    });
    window.matchMedia('(min-width: 834px)').addEventListener('change', (e) => {
      if (e.matches && toggle.getAttribute('aria-expanded') === 'true') close({ restoreFocus: false });
    });
  }


  /* -----------------------------------------------------------
     9. FRISE DE LA MÉTHODE : la ligne se remplit au défilement,
     chaque étape s'allume quand elle passe la ligne des 62 % de l'écran.
     (Sans bibliothèque : un écouteur de défilement, une image par frame.)
     ----------------------------------------------------------- */
  function initScrollAnimations() {
    const timeline = document.querySelector('.timeline');
    if (!timeline || reducedMotion) return;
    const bar = timeline.querySelector('.timeline__progress');
    const steps = [...timeline.querySelectorAll('.step')];
    timeline.classList.add('is-animated');
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.62;
      const r = timeline.getBoundingClientRect();
      const p = Math.min(Math.max((line - r.top) / r.height, 0), 1);
      if (bar) bar.style.transform = `scaleY(${p.toFixed(3)})`;
      steps.forEach((step) => step.classList.toggle('is-active', step.getBoundingClientRect().top < line));
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick, { passive: true });
    update();
  }



  /* -----------------------------------------------------------
     9b. FORMULAIRE DE CONTACT
     - Vérification dans le navigateur, messages d'erreur lisibles
       par les lecteurs d'écran (aria-invalid + aria-describedby).
     - Envoi en fetch vers data-endpoint (Formspree, Netlify Forms…).
       Tant que data-endpoint est vide : le message est préparé dans
       la messagerie du visiteur, adressé à data-mailto (lien mailto:).
     ----------------------------------------------------------- */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    // Arrivée depuis l'ardoise (« Je suis : un hôtel… ») : le message commence déjà
    const METIERS = { hotel: 'un hôtel', agence: 'une agence immobilière', restaurant: 'un restaurant', barbier: 'un salon de barbier' };
    const metier = METIERS[new URLSearchParams(location.search).get('metier')];
    if (metier && form.elements.message && !form.elements.message.value) {
      form.elements.message.value = `Bonjour, je gère ${metier}. `;
    }

    const status = form.querySelector('.form__status');
    const submit = form.querySelector('.form__submit');
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const rules = {
      nom: (v) => (v.trim().length >= 2 ? '' : 'Indiquez votre nom.'),
      email: (v) => {
        if (!v.trim()) return 'Indiquez votre adresse e-mail.';
        return EMAIL_RE.test(v.trim()) ? '' : 'Cette adresse e-mail semble incomplète (exemple : nom@domaine.fr).';
      },
      message: (v) => (v.trim().length >= 10 ? '' : 'Votre message doit contenir au moins 10 caractères.'),
    };

    // Lien mailto: avec le message déjà rédigé (solution de repli)
    const mailtoHref = () => {
      const { nom, email, message } = form.elements;
      const subject = `Demande de contact : ${nom.value.trim()}`;
      const body = `${message.value.trim()}\n\n${nom.value.trim()}\n${email.value.trim()}`;
      return `mailto:${form.dataset.mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };

    const setStatus = (type, text, link) => {
      status.dataset.type = type;
      status.textContent = text;
      if (link) {
        const a = document.createElement('a');
        a.href = link.href;
        a.textContent = link.text;
        status.append(' ', a);
      }
    };

    const check = (field) => {
      const rule = rules[field.name];
      if (!rule) return true;
      const message = rule(field.value);
      const error = document.getElementById(`${field.id}-error`);
      field.setAttribute('aria-invalid', String(Boolean(message)));
      if (error) error.textContent = message;
      return !message;
    };

    // Vérification à la sortie du champ, puis en direct une fois l'erreur affichée
    form.querySelectorAll('input[name], textarea[name]').forEach((field) => {
      field.addEventListener('blur', () => { if (field.value) check(field); });
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') check(field);
      });
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const fields = [...form.querySelectorAll('input[name], textarea[name]')].filter((f) => rules[f.name]);
      const invalid = fields.filter((f) => !check(f));
      if (invalid.length) {
        setStatus('error', 'Merci de corriger les champs indiqués.');
        invalid[0].focus();
        return;
      }
      // Robot (champ piège rempli) : on affiche le même message qu'un envoi réussi, sans rien envoyer
      if (form.elements._gotcha && form.elements._gotcha.value) {
        setStatus('success', 'Merci, votre message est bien parti. Je vous réponds au plus vite.');
        return;
      }

      const to = form.dataset.mailto;
      const endpoint = form.dataset.endpoint;
      if (!endpoint) {
        // Pas de service d'envoi : on ouvre la messagerie avec le message déjà rédigé
        if (!to) return;
        const href = mailtoHref();
        window.location.href = href;
        setStatus('info', "Votre messagerie s'ouvre avec le message prêt : il ne reste qu'à l'envoyer. Rien ne s'ouvre ?",
          { href: `mailto:${to}`, text: `Écrivez à ${to}` });
        return;
      }

      submit.disabled = true;
      setStatus('info', 'Envoi en cours…');
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
          // Abandon après 15 s pour ne pas laisser le visiteur attendre indéfiniment
          signal: window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined,
        });
        if (!response.ok) throw new Error(String(response.status));
        form.reset();
        fields.forEach((f) => f.removeAttribute('aria-invalid'));
        setStatus('success', 'Merci, votre message est bien parti. Je vous réponds au plus vite.');
      } catch (e) {
        // Le texte saisi est conservé ; le lien reprend le message tel quel
        setStatus('error', "L'envoi n'a pas abouti (connexion lente ou coupée ?). Votre message est conservé : réessayez dans un instant, ou",
          to ? { href: mailtoHref(), text: 'envoyez-le par e-mail.' } : null);
      } finally {
        submit.disabled = false;
      }
    });
  }


  /* -----------------------------------------------------------
     10. ARDOISE DE L'ACCUEIL — « Je suis : … »
     Le lien mène au formulaire (fonctionne sans JS) ; avec JS, le
     métier est entouré à la craie et le message est pré-rempli.
     ----------------------------------------------------------- */
  function initBoard() {
    const board = document.querySelector('.board');
    const message = document.getElementById('cf-message');
    if (!board || !message) return;
    let prefill = '';
    board.addEventListener('click', (event) => {
      const trade = event.target.closest('[data-trade]');
      if (!trade) return;
      board.querySelectorAll('[data-trade]').forEach((t) => t.removeAttribute('aria-current'));
      trade.setAttribute('aria-current', 'true');
      // On ne remplace que notre propre amorce, jamais ce que le visiteur a écrit
      if (!message.value.trim() || message.value === prefill) {
        prefill = `Bonjour, je gère ${trade.dataset.trade}. `;
        message.value = prefill;
      }
      // Après le défilement : curseur en fin de message
      window.setTimeout(() => {
        message.focus({ preventScroll: true });
        message.setSelectionRange(message.value.length, message.value.length);
      }, reducedMotion ? 0 : 900);
    });
  }


  /* -----------------------------------------------------------
     10b. DÉMO EN DIRECT DANS LA MAQUETTE
     Le site de démo est rendu comme sur un écran d'ordinateur
     (1280 px de large) puis réduit pour tenir dans la maquette ;
     sur un écran de moins de 700 px, il garde sa largeur réelle
     (version mobile de la démo).
     ----------------------------------------------------------- */
  function initLiveDemo() {
    if (!('ResizeObserver' in window)) return;
    const phone = window.matchMedia('(max-width: 699px)');
    // Chaque démo (Maison Azur, restaurant, barbier) a son propre cadre
    document.querySelectorAll('.browser__frame').forEach((frame) => {
      const screen = frame.parentElement;
      new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect;
        const virtualWidth = phone.matches ? width : 1280;
        const scale = width / virtualWidth;
        screen.style.setProperty('--frame-w', `${virtualWidth}px`);
        screen.style.setProperty('--frame-h', `${height / scale}px`);
        screen.style.setProperty('--frame-scale', String(scale));
      }).observe(screen);
    });
  }


  /* -----------------------------------------------------------
     10b. DÉMO VIDÉO — lecture auto à l'écran, toujours muette
     Démarre quand la moitié de la vidéo est visible, se met en pause
     quand on la quitte. Pas de lecture auto si mouvement réduit.
     Le fichier garde une piste son : elle reste coupée (aucun bouton son).
     ----------------------------------------------------------- */
  // Film de présentation : lecture sans son quand il est visible, pause hors écran
  function initFilm() {
    const video = document.querySelector('.film__video');
    if (!video) return;
    const btn = document.querySelector('.film__play');
    let userPaused = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sync = () => {
      btn.dataset.state = video.paused ? 'paused' : 'playing';
      btn.setAttribute('aria-label', video.paused ? 'Lire la vidéo' : 'Mettre la vidéo en pause');
    };
    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);
    btn.addEventListener('click', () => {
      userPaused = !video.paused;
      if (userPaused) video.pause(); else video.play().catch(() => {});
    });
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !userPaused) video.play().catch(() => {});
      else if (!e.isIntersecting) video.pause();
    }, { threshold: 0.35 }).observe(video);
  }

  // Neige de Noël sur la vidéo d'accueil : 1er décembre → 6 janvier, jamais si le visiteur
  // a réduit les animations ; s'arrête hors écran, onglet caché ou vidéo en pause.
  function initSnow() {
    const canvas = document.querySelector('.hero__snow');
    const now = new Date();
    const season = now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);
    if (!canvas || !season || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    canvas.hidden = false;
    const g = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => { canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr; };
    resize(); new ResizeObserver(resize).observe(canvas);
    const count = window.innerWidth < 700 ? 45 : 90;
    const flakes = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 2.2,
      v: 0.0005 + Math.random() * 0.0014, w: Math.random() * 6,
    }));
    let visible = true, paused = false, raf = 0;
    const draw = (t) => {
      raf = 0;
      if (!visible || paused || document.hidden) return;
      g.clearRect(0, 0, canvas.width, canvas.height);
      for (const f of flakes) {
        f.y += f.v; if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        const x = (f.x + Math.sin(t / 1700 + f.w) * 0.012) * canvas.width;
        g.beginPath(); g.arc(x, f.y * canvas.height, f.r * dpr, 0, 7);
        g.fillStyle = `rgba(255,255,255,${0.4 + f.r / 5})`; g.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(draw); };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(canvas);
    document.addEventListener('visibilitychange', start);
    const pause = document.querySelector('.hero__bg-pause');
    // lu après le clic, une fois que la vidéo a mis à jour son bouton (initHeroBg)
    if (pause) pause.addEventListener('click', () => setTimeout(() => { paused = pause.getAttribute('aria-pressed') === 'true'; start(); }));
    start();
  }

  function initShowcase() {
    const video = document.querySelector('.showcase__video');
    if (!video) return;
    const btn = document.querySelector('.showcase__play');
    const seek = document.querySelector('.showcase__seek');
    const time = document.querySelector('.showcase__time');
    const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    let userPaused = false;
    // Les premières secondes du fichier sont ignorées : la démo commence (et reboucle) à data-start
    const START = Number(video.dataset.start) || 0;
    const length = () => Math.max((video.duration || 0) - START, 0);
    const toStart = () => { if (video.currentTime < START - 0.05) video.currentTime = START; };
    video.addEventListener('loadedmetadata', toStart);
    video.addEventListener('play', toStart);
    video.addEventListener('ended', () => { video.currentTime = START; video.play().catch(() => {}); });

    video.muted = true;
    video.addEventListener('volumechange', () => { if (!video.muted) video.muted = true; });

    const syncButton = () => {
      const playing = !video.paused;
      btn.dataset.state = playing ? 'playing' : 'paused';
      btn.setAttribute('aria-label', playing ? 'Mettre la vidéo en pause' : 'Lire la vidéo');
    };
    video.addEventListener('play', syncButton);
    video.addEventListener('pause', syncButton);
    video.addEventListener('timeupdate', () => {
      const d = length();
      const t = Math.max(video.currentTime - START, 0);
      if (d) seek.value = String(Math.round((t / d) * 1000));
      time.textContent = `${fmt(t)} / ${fmt(d)}`;
    });

    btn.addEventListener('click', () => {
      if (video.paused) { userPaused = false; video.play().catch(() => {}); }
      else { userPaused = true; video.pause(); }
    });
    seek.addEventListener('input', () => {
      if (video.duration) video.currentTime = START + (Number(seek.value) / 1000) * length();
    });

    if (reducedMotion || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { if (!userPaused) video.play().catch(() => {}); }
      else video.pause();
    }, { threshold: 0.35 }).observe(video);
  }


  /* -----------------------------------------------------------
     10c. VIDÉO D'ARRIÈRE-PLAN EN 3D
     Chargée après la page ; petite version sur téléphone ; rien si
     mouvement réduit ou économie de données. Inclinaison selon la
     souris, léger recul au défilement, pause quand on ne la voit plus.
     ----------------------------------------------------------- */
  function initHeroBg() {
    const video = document.querySelector('.hero__bg-video');
    const hero = document.querySelector('.hero');
    const pause = document.querySelector('.hero__bg-pause');
    const saveData = navigator.connection && navigator.connection.saveData;
    if (!video || !hero || reducedMotion || saveData) return;
    const small = window.matchMedia('(max-width: 700px)').matches;
    video.src = small ? video.dataset.srcSmall : video.dataset.src;
    video.addEventListener('playing', () => { video.classList.add('is-playing'); pause.hidden = false; }, { once: true });
    video.addEventListener('error', () => video.remove());

    let userPaused = false, visible = true;
    const run = () => (visible && !userPaused ? video.play().catch(() => {}) : video.pause());
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(hero);
    pause.addEventListener('click', () => {
      userPaused = !userPaused;
      pause.setAttribute('aria-pressed', String(userPaused));
      pause.textContent = userPaused ? 'Lecture' : 'Pause';
      run();
    });

    // Effet 3D : la vidéo s'incline vers la souris (max 5°) et recule un peu au défilement
    const tilt = video.parentElement;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const frame = () => {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      const sc = Math.min(window.scrollY / hero.offsetHeight, 1);
      tilt.style.setProperty('--rx', `${(-cy * 5).toFixed(2)}deg`);
      tilt.style.setProperty('--ry', `${(cx * 5).toFixed(2)}deg`);
      tilt.style.setProperty('--s', (1.04 + sc * 0.08).toFixed(3));
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(frame) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    if (window.matchMedia('(pointer: fine)').matches) {
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width - 0.5;
        ty = (e.clientY - r.top) / r.height - 0.5;
        kick();
      });
      hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; kick(); });
    }
    window.addEventListener('scroll', () => { if (visible) kick(); }, { passive: true });
  }


  /* -----------------------------------------------------------
     10d. IMAGES DE FOND DES SECTIONS : chargement à l'approche,
     profondeur au défilement (l'image glisse plus lentement que le texte).
     ----------------------------------------------------------- */
  function initSectionBgs() {
    const bgs = [...document.querySelectorAll('.section-bg, .section-photo__img')];
    if (!bgs.length) return;
    const visible = new Set();
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      const parallax = e.target.classList.contains('section-bg');   // la photo nette ne bouge pas
      if (e.isIntersecting) { e.target.classList.add('is-in'); if (parallax) visible.add(e.target); }
      else visible.delete(e.target);
      kick();
    }), { rootMargin: '300px 0px' });
    bgs.forEach((bg) => io.observe(bg));
    if (reducedMotion) return;

    let raf = 0;
    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      visible.forEach((bg) => {
        const r = bg.parentElement.getBoundingClientRect();
        const offset = (r.top + r.height / 2 - vh / 2) / (vh + r.height);   // -0,5 … 0,5
        bg.style.setProperty('--py', `${(offset * r.height * 0.22).toFixed(1)}px`);
      });
    };
    function kick() { if (!raf && !reducedMotion) raf = requestAnimationFrame(frame); }
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick, { passive: true });
  }


  /* -----------------------------------------------------------
     10e. LIGNES DE CODE EN FOND (défilement horizontal, en pause hors écran)
     ----------------------------------------------------------- */
  const CODE_LINES = [
    'const reponse = await assistant.repondre(message, { ton: "chaleureux" });',
    '<section class="reservation" aria-label="Réserver une table">',
    'if (creneau.disponible) envoyerConfirmation(client.email);',
    'relances.planifier({ apres: "48h", canal: "sms" });',
    'fetch("/api/demandes", { method: "POST", body: formulaire });',
    '.hero { min-height: 100svh; display: grid; place-items: end; }',
    'export function qualifier(acheteur) { return acheteur.budget >= bien.prix; }',
    'document.querySelector("#contact").scrollIntoView({ behavior: "smooth" });',
    'agenda.ajouter({ visite: "samedi 10h", agent: "Claire" });',
    '<meta name="description" content="Hôtel en bord de mer, réservation directe">',
  ];
  function initCodeBgs() {
    const layers = document.querySelectorAll('.code-bg');
    if (!layers.length) return;
    layers.forEach((layer, n) => {
      for (let r = 0; r < 6; r++) {
        const lines = CODE_LINES.slice((r * 3 + n) % CODE_LINES.length).concat(CODE_LINES).slice(0, 4);
        const text = lines.map((l) => `<span>${l.replace(/</g, '&lt;')}</span>`).join('');
        const row = document.createElement('div');
        row.className = 'code-row';
        row.style.setProperty('--dur', `${80 + ((r * 17 + n * 11) % 50)}s`);
        row.style.setProperty('--dir', r % 2 ? 'reverse' : 'normal');
        row.innerHTML = text + text;   // contenu doublé : la boucle ne se voit pas
        layer.appendChild(row);
      }
    });
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      e.target.classList.toggle('is-paused', !e.isIntersecting);
    }));
    layers.forEach((l) => io.observe(l));
  }


  /* -----------------------------------------------------------
     10f. APPARITIONS AU DÉFILEMENT (IntersectionObserver)
     Chaque texte apparaît en fondu en glissant légèrement vers le haut
     dès qu'il entre dans l'écran ; les titres montent mot par mot.
     Sans JavaScript ou avec « mouvement réduit », tout reste visible.
     ----------------------------------------------------------- */
  const REVEAL_ITEMS = [
    '.board__menu li', '.board__ask', '.board__trades li', '.board__foot',
    '.section-lead', '.showcase__frame', '.showcase__points li',
    '.card', '.services__cta', '.project__visual', '.project__body > *', '.chat',
    '.method__head > :not(.section-title)', '.step',
    '.about__body > :not(.section-title):not(.about__facts)', '.about__facts > li',
    '.contact__intro > :not(.section-title):not(.contact__list)', '.contact__list > li', '#contact-form',
    '.hero__lead', '.hero__actions', '.pillar', '.zones__list li', '.faq__item',
    '.page-hero__lead', '.film__frame', '.cta-band__inner > *',
    '.site-footer__inner > *',
  ].join(',');

  function splitWords(title) {
    title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let n = 0;
    nodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
        const i = document.createElement('span'); i.className = 'w__i'; i.textContent = part;
        i.style.setProperty('--wi', n++);
        w.appendChild(i); frag.appendChild(w);
      });
      node.replaceWith(frag);
    });
  }

  function initReveal() {
    if (reducedMotion || !('IntersectionObserver' in window)) return;
    const titles = [...document.querySelectorAll('.hero__title, .section-title, .board__title')];
    titles.forEach((t) => { splitWords(t); t.classList.add('reveal-title'); });
    const items = [...document.querySelectorAll(REVEAL_ITEMS)];
    items.forEach((el) => el.classList.add('reveal'));

    const io = new IntersectionObserver((entries) => {
      // Les éléments qui entrent ensemble apparaissent en cascade, dans l'ordre de la page
      const batch = entries.filter((e) => e.isIntersecting).map((e) => e.target)
        .sort((x, y) => (x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      batch.forEach((el, k) => {
        el.style.setProperty('--ri', Math.min(k, 6));
        el.classList.add('is-visible');
        io.unobserve(el);
        // Une fois apparu, l'élément retrouve ses transitions d'origine (survols, etc.)
        if (el.classList.contains('reveal')) {
          setTimeout(() => { el.classList.remove('reveal', 'is-visible'); el.style.removeProperty('--ri'); }, 1100 + k * 80);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    // Le navigateur calcule d'abord l'état caché (lecture forcée de la mise en page),
    // sinon le haut de page apparaîtrait d'un coup, sans animation
    void document.body.offsetHeight;
    const all = [...titles, ...items];
    all.forEach((el) => io.observe(el));

    // Filet de sécurité : si l'observateur ne s'est pas déclenché (onglet ouvert en arrière-plan,
    // économie d'énergie…), tout ce qui est déjà à l'écran ou au-dessus s'affiche quand même
    const rescue = () => {
      const limit = window.innerHeight;
      all.forEach((el) => {
        if (!el.classList.contains('reveal') && !el.classList.contains('reveal-title')) return;
        if (el.classList.contains('is-visible') || el.getBoundingClientRect().top > limit) return;
        el.classList.add('is-visible');
        io.unobserve(el);
      });
    };
    setTimeout(rescue, 2500);
    window.addEventListener('scroll', () => { clearTimeout(rescue.t); rescue.t = setTimeout(rescue, 1200); }, { passive: true });
  }


  /* -----------------------------------------------------------
     10g. ASSISTANT : discussion avec la fonction serveur (Claude)
     La conversation reste dans la page ; rien n'est stocké côté site.
     ----------------------------------------------------------- */
  function initAssistant() {
    const root = document.querySelector('.assistant');
    if (!root) return;
    const launcher = root.querySelector('.assistant__launcher');
    const panel = root.querySelector('.assistant__panel');
    const closeBtn = root.querySelector('.assistant__close');
    const log = root.querySelector('.assistant__log');
    const form = root.querySelector('.assistant__form');
    const input = root.querySelector('textarea');
    const send = root.querySelector('.assistant__send');
    const robot = document.getElementById('assistant-robot');
    const history = [];   // { role: 'user' | 'assistant', content }
    const THINK_MS = reducedMotion ? 600 : 2000;   // le robot « réfléchit » au moins 2 s avant de répondre
    const GREETING = "Bonjour ! Je réponds à vos questions sur les sites web, les chatbots et les automatisations de Kyan Digital. Que souhaitez-vous savoir ?";
    let busy = false;
    let greeted = false;
    const pause = (ms) => new Promise((r) => setTimeout(r, ms));

    const scrollDown = () => { log.scrollTop = log.scrollHeight; };
    const avatar = () => {
      const a = document.createElement('span');
      a.className = 'assistant__avatar';
      a.appendChild(robot.content.cloneNode(true));
      return a;
    };
    const add = (text, who) => {
      const row = document.createElement('li');
      row.className = `assistant__row assistant__row--${who}`;
      if (who === 'bot') row.appendChild(avatar());
      const bubble = document.createElement('p');
      bubble.className = 'assistant__msg';
      bubble.textContent = text;   // texte brut : jamais de HTML venu de l'extérieur
      row.appendChild(bubble);
      log.appendChild(row);
      scrollDown();
      return row;
    };
    const typing = () => {
      const row = document.createElement('li');
      row.className = 'assistant__row assistant__row--bot assistant__row--typing';
      row.setAttribute('aria-label', "L'assistant écrit");
      row.appendChild(avatar());
      const dots = document.createElement('span');
      dots.className = 'assistant__typing';
      dots.innerHTML = '<i></i><i></i><i></i>';
      row.appendChild(dots);
      log.appendChild(row);
      scrollDown();
      return row;
    };

    // Le message d'accueil s'écrit à la première ouverture seulement
    const greet = async () => {
      greeted = true;
      busy = true; send.disabled = true;
      const t = typing();
      await pause(reducedMotion ? 300 : 1400);
      t.remove();
      add(GREETING, 'bot');
      busy = false; send.disabled = false;
    };

    let closeTimer = 0;
    const setOpen = (open) => {
      clearTimeout(closeTimer);
      launcher.setAttribute('aria-expanded', String(open));
      if (open) {
        panel.classList.remove('is-leaving');
        panel.hidden = false;
        root.classList.add('is-open');
        panel.classList.add('is-entering');
        panel.addEventListener('animationend', () => panel.classList.remove('is-entering'), { once: true });
        input.focus({ preventScroll: true });
        if (!greeted) greet();
      } else {
        panel.classList.remove('is-entering');
        panel.classList.add('is-leaving');
        closeTimer = setTimeout(() => {
          panel.hidden = true;
          panel.classList.remove('is-leaving');
          root.classList.remove('is-open');
          launcher.focus();
        }, reducedMotion ? 0 : 220);
      }
    };
    launcher.addEventListener('click', () => setOpen(true));
    closeBtn.addEventListener('click', () => setOpen(false));
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });

    // Le champ grandit avec le texte ; Entrée envoie, Maj+Entrée va à la ligne
    input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 120)}px`; });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
    });

    const ask = async () => {
      const endpoint = root.dataset.endpoint;
      if (!endpoint) {
        return "L'assistant n'est pas encore branché. Pour votre projet, appelez Tayeb au 07 50 41 40 68 ou laissez un message dans le formulaire en bas de la page.";
      }
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 30000);
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: history.slice(-12) }),
          signal: controller.signal,
        });
        clearTimeout(timer);
        const data = await res.json().catch(() => ({}));
        return data.reply || "Je n'ai pas pu répondre. Vous pouvez joindre Tayeb au 07 50 41 40 68.";
      } catch {
        return "La connexion a échoué. Réessayez dans un instant, ou appelez le 07 50 41 40 68.";
      }
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text || busy) return;
      busy = true; send.disabled = true;
      add(text, 'user');
      history.push({ role: 'user', content: text });
      input.value = ''; input.style.height = 'auto';
      const t = typing();
      // La réponse et le temps de réflexion courent en parallèle : au moins 2 s, plus si le serveur est lent
      const [reply] = await Promise.all([ask(), pause(THINK_MS)]);
      t.remove();
      add(reply, 'bot');
      history.push({ role: 'assistant', content: reply });
      busy = false; send.disabled = false;
      input.focus();
    });
  }


  /* -----------------------------------------------------------
     11. DÉMARRAGE
     ----------------------------------------------------------- */
  initHeader();
  initSmoothScroll();
  initSmoothAnchors();
  initMobileMenu();
  initScrollAnimations();
  initContactForm();
  initBoard();
  initLiveDemo();

  // Noël : le petit sapin du logo n'apparaît que du 1er décembre au 6 janvier
  const now = new Date();
  if (now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6)) {
    document.querySelectorAll('.brand__noel').forEach((el) => { el.hidden = false; });
  }
  initShowcase();
  initSnow();
  initFilm();
  initSectionBgs();
  initReveal();
  initAssistant();
  initCodeBgs();
  if (document.readyState === 'complete') initHeroBg();
  else window.addEventListener('load', initHeroBg, { once: true });

})();
