/* =============================================================
   Azur Digital — main.js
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
   9. Animations au défilement (GSAP + ScrollTrigger)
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
    const { Lenis, gsap, ScrollTrigger } = window;
    if (reducedMotion || !Lenis || !gsap || !ScrollTrigger) return;
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }


  /* -----------------------------------------------------------
     3. DÉFILEMENT DOUX DES LIENS INTERNES
     (pas de scroll-behavior: smooth en CSS : il fausse ScrollTrigger)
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
     9. ANIMATIONS AU DÉFILEMENT (GSAP + ScrollTrigger)
     Contenu visible par défaut ; animations créées seulement si
     l'utilisateur accepte le mouvement.
     ----------------------------------------------------------- */
  function initScrollAnimations() {
    const { gsap, ScrollTrigger } = window;
    if (!gsap || !ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      // Titres : les mots montent un par un, comme sortis d'une fente
      const titles = document.querySelectorAll('.hero__title, .section-title, .board__title');
      titles.forEach((title) => {
        if (!title.dataset.split) {
          title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
          const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
          const nodes = [];
          while (walker.nextNode()) nodes.push(walker.currentNode);
          nodes.forEach((node) => {
            const frag = document.createDocumentFragment();
            node.textContent.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
              const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
              const i = document.createElement('span'); i.className = 'w__i'; i.textContent = part;
              w.appendChild(i); frag.appendChild(w);
            });
            node.replaceWith(frag);
          });
          title.dataset.split = '1';
        }
        const inHero = title.closest('.hero');
        gsap.from(title.querySelectorAll('.w__i'), {
          yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: 0.045,
          delay: inHero ? 0.15 : 0,
          scrollTrigger: inHero ? undefined : { trigger: title, start: 'top 88%', once: true },
        });
      });

      // Le reste du texte : apparition en fondu qui monte, en cascade
      const items = gsap.utils.toArray([
        '.hero__subtitle', '.hero__call', '.board__menu li', '.board__ask', '.board__trades li', '.board__foot',
        '.section-lead', '.showcase__frame', '.showcase__points li',
        '.card', '.services__cta', '.project__visual', '.project__body > *', '.chat',
        '.method__head > :not(.section-title)', '.step',
        '.about__body > :not(.section-title):not(.about__facts)', '.about__facts > li',
        '.contact__intro > :not(.section-title):not(.contact__list)', '.contact__list > li', '#contact-form',
        '.site-footer__inner > *',
      ].join(','));
      gsap.set(items, { autoAlpha: 0, y: 28 });
      ScrollTrigger.batch(items, {
        start: 'top 96%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, overwrite: true }),
      });

      // Les démos et images changent la hauteur de la page en chargeant : on recalcule les déclencheurs
      window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });

      // La frise de la méthode
      // Frise : la ligne se remplit, chaque étape s'allume quand on l'atteint
      const timeline = document.querySelector('.timeline');
      if (timeline) {
        timeline.classList.add('is-animated');
        gsap.fromTo('.timeline__progress', { scaleY: 0 }, {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: timeline, start: 'top 62%', end: 'bottom 62%', scrub: 0.4 },
        });
        timeline.querySelectorAll('.step').forEach((step) => {
          ScrollTrigger.create({
            trigger: step,
            start: 'top 62%',
            onEnter: () => step.classList.add('is-active'),
            onLeaveBack: () => step.classList.remove('is-active'),
          });
        });
        // Retour à l'état « tout allumé » si la préférence change
        return () => timeline.classList.remove('is-animated');
      }
    });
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
  function initShowcase() {
    const video = document.querySelector('.showcase__video');
    if (!video) return;
    const btn = document.querySelector('.showcase__play');
    const seek = document.querySelector('.showcase__seek');
    const time = document.querySelector('.showcase__time');
    const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    let userPaused = false;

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
      const d = video.duration || 0;
      if (d) seek.value = String(Math.round((video.currentTime / d) * 1000));
      time.textContent = `${fmt(video.currentTime)} / ${fmt(d)}`;
    });

    btn.addEventListener('click', () => {
      if (video.paused) { userPaused = false; video.play().catch(() => {}); }
      else { userPaused = true; video.pause(); }
    });
    seek.addEventListener('input', () => {
      if (video.duration) video.currentTime = (Number(seek.value) / 1000) * video.duration;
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
  initShowcase();
  initSectionBgs();
  initCodeBgs();
  if (document.readyState === 'complete') initHeroBg();
  else window.addEventListener('load', initHeroBg, { once: true });

})();
