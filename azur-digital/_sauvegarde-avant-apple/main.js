/* =============================================================
   Azur Digital — main.js
   Script classique en "defer" : exécuté après la lecture du HTML.

   Ordre de chargement (performance) :
   1. HTML + CSS + image de secours    → page lisible immédiatement
   2. En-tête, menu, curseur, GSAP     → dès l'exécution du script
   3. Vidéo showreel                   → après l'événement "load"
   4. Particules Three.js              → en dernier, navigateur au repos

   Sommaire
   1. Préférences & état partagé
   2. En-tête
   3. Défilement doux des liens internes
   4. Menu mobile
   5. Vidéo de l'accueil
   6. Bouton pause
   7. Curseur personnalisé
   8. Micro-interactions (boutons magnétiques, halo des cartes)
   9. Animations au défilement (GSAP + ScrollTrigger)
   9b. Formulaire de contact
   10. Particules 3D (Three.js)
   11. Démarrage
   ============================================================= */

(() => {
  'use strict';

  /* -----------------------------------------------------------
     1. PRÉFÉRENCES & ÉTAT PARTAGÉ
     ----------------------------------------------------------- */
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isSmallScreen = window.matchMedia('(max-width: 767px)').matches;
  // Appareil modeste : 3D simplifiée
  const lowPower = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;

  const hero = document.querySelector('.hero');

  // État commun à la vidéo et aux particules
  const motion = {
    userPaused: false,
    heroVisible: true,
    listeners: new Set(),
    shouldRun() { return !this.userPaused && this.heroVisible && !document.hidden; },
    notify() { this.listeners.forEach((fn) => fn(this.shouldRun())); },
    subscribe(fn) { this.listeners.add(fn); fn(this.shouldRun()); },
  };

  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      motion.heroVisible = entry.isIntersecting;
      motion.notify();
    }).observe(hero);
  }
  document.addEventListener('visibilitychange', () => motion.notify());


  /* -----------------------------------------------------------
     2. EN-TÊTE
     Transparent sur l'accueil, verre dépoli ensuite.
     IntersectionObserver : aucun calcul pendant le défilement.
     ----------------------------------------------------------- */
  function initHeader() {
    const header = document.querySelector('.site-header');
    if (!header || !hero || !('IntersectionObserver' in window)) return;

    // Sentinelle placée 40 px sous le haut de la page : elle sort de l'écran
    // dès qu'on a défilé de 40 px → l'en-tête passe en verre dépoli.
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:40px;left:0;width:1px;height:1px;pointer-events:none;';
    hero.prepend(sentinel);

    new IntersectionObserver(([entry]) => {
      header.dataset.state = entry.isIntersecting ? 'top' : 'scrolled';
    }).observe(sentinel);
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
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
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
      if (main) main.inert = true;
      const first = menu.querySelector('a');
      if (first) first.focus();
    };
    const close = ({ restoreFocus = true } = {}) => {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      if (label) label.textContent = 'Menu';
      document.body.classList.remove('menu-open');
      if (main) main.inert = false;
      window.setTimeout(() => { menu.hidden = true; }, reducedMotion ? 0 : 400);
      if (restoreFocus) toggle.focus();
    };

    toggle.addEventListener('click', () => (toggle.getAttribute('aria-expanded') === 'true' ? close() : open()));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) close({ restoreFocus: false }); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') close();
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => {
      if (e.matches && toggle.getAttribute('aria-expanded') === 'true') close({ restoreFocus: false });
    });
  }


  /* -----------------------------------------------------------
     5. VIDÉO DE L'ACCUEIL
     - Chargée après "load", version allégée sur mobile.
     - Fichier absent : l'image de secours reste affichée.
     - Pas de vidéo si mouvement réduit ou économiseur de données.
     ----------------------------------------------------------- */
  function initHeroVideo() {
    const video = document.querySelector('.hero__video');
    if (!video || reducedMotion || saveData) return;

    const sources = [isSmallScreen && video.dataset.srcMobile, video.dataset.src].filter(Boolean);
    let index = 0;
    const tryNext = () => {
      if (index >= sources.length) { video.remove(); return; }
      video.src = sources[index++];
      video.load();
    };

    video.muted = true;
    video.addEventListener('error', tryNext);
    video.addEventListener('canplay', () => {
      showMotionToggle();
      motion.subscribe((run) => (run ? video.play().catch(() => {}) : video.pause()));
    }, { once: true });
    video.addEventListener('playing', () => video.classList.add('is-ready'), { once: true });
    tryNext();
  }


  /* -----------------------------------------------------------
     6. BOUTON PAUSE (vidéo + particules) — WCAG 2.2.2
     ----------------------------------------------------------- */
  const motionToggle = document.querySelector('.motion-toggle');
  function showMotionToggle() { if (motionToggle) motionToggle.hidden = false; }
  function initMotionToggle() {
    if (!motionToggle) return;
    const label = motionToggle.querySelector('.motion-toggle__label');
    motionToggle.addEventListener('click', () => {
      motion.userPaused = !motion.userPaused;
      motionToggle.setAttribute('aria-pressed', String(motion.userPaused));
      motionToggle.setAttribute('aria-label', motion.userPaused ? 'Reprendre les animations' : 'Mettre les animations en pause');
      if (label) label.textContent = motion.userPaused ? 'Lecture' : 'Pause';
      motion.notify();
    });
    motionToggle.setAttribute('aria-label', 'Mettre les animations en pause');
  }


  /* -----------------------------------------------------------
     7. CURSEUR PERSONNALISÉ
     Souris uniquement, jamais en mouvement réduit. Un point suit
     exactement le pointeur, un anneau le rejoint en douceur.
     La boucle s'arrête quand l'anneau est arrivé (économie CPU).
     ----------------------------------------------------------- */
  function initCursor() {
    const cursor = document.querySelector('.cursor');
    if (!cursor || !finePointer || reducedMotion) return;

    const dot = cursor.querySelector('.cursor__dot');
    const ring = cursor.querySelector('.cursor__ring');
    document.documentElement.classList.add('has-cursor');

    const pos = { x: innerWidth / 2, y: innerHeight / 2 };
    const ringPos = { ...pos };
    let rafId = 0;

    const loop = () => {
      ringPos.x += (pos.x - ringPos.x) * 0.2;
      ringPos.y += (pos.y - ringPos.y) * 0.2;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      const done = Math.abs(pos.x - ringPos.x) < 0.1 && Math.abs(pos.y - ringPos.y) < 0.1;
      rafId = done ? 0 : requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      cursor.classList.remove('is-hidden');
      if (!rafId) rafId = requestAnimationFrame(loop);
    }, { passive: true });

    document.addEventListener('pointerover', (e) => {
      cursor.classList.toggle('is-hover', Boolean(e.target.closest('a, button, [data-card], label')));
    });
    document.documentElement.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
  }


  /* -----------------------------------------------------------
     8. MICRO-INTERACTIONS
     - Boutons magnétiques : léger déplacement vers la souris (6 px max).
     - Cartes : le halo suit la souris (variables CSS --mx / --my).
     ----------------------------------------------------------- */
  function initMicroInteractions() {
    if (!finePointer || reducedMotion) return;

    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        el.style.transform = `translate3d(${dx * 6}px, ${dy * 4}px, 0)`;
      });
      // Retour en place : la transition sur transform est définie dans style.css (.btn)
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });

    document.querySelectorAll('[data-card]').forEach((card) => {
      let frame = 0;
      card.addEventListener('pointermove', (e) => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${e.clientX - r.left}px`);
          card.style.setProperty('--my', `${e.clientY - r.top}px`);
          frame = 0;
        });
      });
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
      // Accueil : le texte s'éloigne doucement au défilement
      if (hero) {
        gsap.to('.hero__content', {
          y: -60,
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 30%', scrub: 0.5 },
        });
      }

      // Titres de section
      gsap.utils.toArray('[data-reveal]').forEach((el, i) => {
        gsap.from(el, {
          y: 30,
          opacity: 0,
          duration: 1.1,
          delay: (i % 3) * 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      });

      // Cartes : apparition échelonnée
      const cards = gsap.utils.toArray('[data-card]');
      if (cards.length) {
        gsap.from(cards, {
          y: 50,
          opacity: 0,
          duration: 1.2,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform',          // rend la main au :hover CSS
          scrollTrigger: { trigger: '.cards', start: 'top 82%', once: true },
        });
      }

      // Réalisations : le projet monte, l'image dézoome doucement au défilement
      gsap.utils.toArray('[data-project]').forEach((project) => {
        gsap.from(project, {
          y: 60,
          opacity: 0,
          duration: 1.2,
          ease: 'power3.out',
          scrollTrigger: { trigger: project, start: 'top 85%', once: true },
        });
        const img = project.querySelector('.browser__img');
        if (img) {
          gsap.fromTo(img, { scale: 1.14 }, {
            scale: 1,
            ease: 'none',
            scrollTrigger: { trigger: project, start: 'top bottom', end: 'bottom 40%', scrub: 0.6 },
          });
        }
      });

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
          gsap.from(step.querySelectorAll('.step__num, .step__title, .step__text'), {
            x: 24,
            opacity: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: { trigger: step, start: 'top 80%', once: true },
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
        return EMAIL_RE.test(v.trim()) ? '' : 'Cette adresse e-mail semble incomplète (exemple : nom@domaine.fr).';
      },
      message: (v) => (v.trim().length >= 10 ? '' : 'Votre message doit contenir au moins 10 caractères.'),
    };

    const setStatus = (type, text) => {
      status.dataset.type = type;
      status.textContent = text;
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
      if (form.elements.site && form.elements.site.value) return;   // robot : on ignore

      const endpoint = form.dataset.endpoint;
      if (!endpoint) {
        // Pas de service d'envoi : on ouvre la messagerie avec le message déjà rédigé
        const to = form.dataset.mailto;
        if (!to) return;
        const { nom, email, message } = form.elements;
        const subject = `Demande de contact : ${nom.value.trim()}`;
        const body = `${message.value.trim()}\n\n${nom.value.trim()}\n${email.value.trim()}`;
        window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        setStatus('info', `Votre messagerie s'ouvre avec le message prêt : il ne reste qu'à l'envoyer. Si rien ne s'ouvre, écrivez directement à ${to}.`);
        return;
      }

      submit.disabled = true;
      setStatus('info', 'Envoi en cours…');
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error(String(response.status));
        form.reset();
        fields.forEach((f) => f.removeAttribute('aria-invalid'));
        setStatus('success', 'Merci, votre message est bien parti. Je vous réponds au plus vite.');
      } catch (e) {
        setStatus('error', "L'envoi n'a pas abouti. Réessayez dans un instant ou écrivez-moi directement par e-mail.");
      } finally {
        submit.disabled = false;
      }
    });
  }


  /* -----------------------------------------------------------
     10. PARTICULES 3D (Three.js)
     Une sphère de particules bleutées qui respire lentement.
     - La souris incline la sphère et illumine les points proches.
     - Une géométrie, un shader, un appel de dessin.
     - Mobile / appareil modeste : moins de points, pas de souris,
       résolution réduite. Économiseur de données : désactivée.
     - Mouvement réduit : une seule image fixe.
     ----------------------------------------------------------- */
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

  const PARTICLE_VERTEX = /* glsl */ `
    uniform float uTime;
    uniform float uSize;
    uniform float uPixelRatio;
    uniform vec2  uMouse;      // position de la souris (-1..1)
    uniform float uAspect;
    attribute float aSeed;
    varying float vGlow;
    varying float vDepth;

    // Bruit doux et peu coûteux : la sphère « respire »
    float wobble(vec3 p, float t) {
      return sin(p.x * 3.1 + t) * sin(p.y * 2.7 + t * 0.8) * sin(p.z * 2.3 + t * 1.2);
    }

    void main() {
      vec3 dir = normalize(position);
      float t = uTime * 0.35;
      vec3 pos = dir * (1.0 + 0.07 * wobble(dir * 1.6, t) + 0.02 * sin(t * 2.0 + aSeed * 6.28));

      // Distance à la souris, à l'écran
      vec4 clip = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      vec2 ndc = clip.xy / clip.w;
      float d = distance(ndc * vec2(uAspect, 1.0), uMouse * vec2(uAspect, 1.0));
      float near = smoothstep(0.45, 0.0, d);
      pos += dir * near * 0.12;                       // les points s'écartent légèrement

      vec4 mv = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = uSize * uPixelRatio * (0.6 + 0.4 * aSeed) / -mv.z;

      vDepth = smoothstep(-1.2, 1.2, (modelMatrix * vec4(pos, 1.0)).z); // face avant plus lumineuse
      vGlow = near;
    }
  `;

  const PARTICLE_FRAGMENT = /* glsl */ `
    uniform vec3 uColor;
    uniform vec3 uColorLight;
    varying float vGlow;
    varying float vDepth;

    void main() {
      float d = length(gl_PointCoord - 0.5);
      float alpha = smoothstep(0.5, 0.0, d);          // point rond et doux
      vec3 color = mix(uColor, uColorLight, vGlow * 0.8 + vDepth * 0.25);
      gl_FragColor = vec4(color, alpha * (0.18 + 0.55 * vDepth + 0.5 * vGlow));
    }
  `;

  function hasWebGL() {
    try {
      const c = document.createElement('canvas');
      return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
    } catch (e) { return false; }
  }

  async function initParticles() {
    const canvas = document.querySelector('.hero__particles');
    if (!canvas || saveData || !hasWebGL()) return;

    let THREE;
    try { THREE = await import(THREE_URL); } catch (e) { return; }

    const simplified = isSmallScreen || lowPower || !finePointer;
    const COUNT = simplified ? 1400 : 4200;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
    const pixelRatio = Math.min(window.devicePixelRatio || 1, simplified ? 1.25 : 1.75);
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(0, 0, 6);

    // Répartition régulière sur la sphère (spirale de Fibonacci)
    const positions = new Float32Array(COUNT * 3);
    const seeds = new Float32Array(COUNT);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < COUNT; i++) {
      const y = 1 - (i / (COUNT - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * i;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(theta) * r;
      seeds[i] = Math.random();
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    const uniforms = {
      uTime: { value: 0 },
      uSize: { value: simplified ? 26 : 22 },
      uPixelRatio: { value: pixelRatio },
      uMouse: { value: new THREE.Vector2(10, 10) },   // hors écran au départ
      uAspect: { value: 1 },
      uColor: { value: new THREE.Color('#2D9CFF') },
      uColorLight: { value: new THREE.Color('#BFE1FF') },
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const sphere = new THREE.Points(geometry, material);
    scene.add(sphere);

    /* --- Placement : à droite sur grand écran, en haut au centre sur mobile --- */
    const layout = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      uniforms.uAspect.value = w / h;
      const wide = w / h > 1.1;
      const visibleHalfWidth = Math.tan(THREE.MathUtils.degToRad(17.5)) * 6 * camera.aspect;
      sphere.position.set(wide ? visibleHalfWidth * 0.48 : 0, wide ? 0 : 0.9, 0);
      sphere.scale.setScalar(wide ? 1.35 : 1.05);
      if (!running) render();
    };

    /* --- Souris : inclinaison douce + illumination locale --- */
    const target = { x: 0, y: 0 };
    const mouseNdc = new THREE.Vector2(10, 10);
    if (!simplified && !reducedMotion) {
      window.addEventListener('pointermove', (e) => {
        const r = canvas.getBoundingClientRect();
        mouseNdc.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
        target.x = mouseNdc.x;
        target.y = mouseNdc.y;
      }, { passive: true });
    }

    const render = () => renderer.render(scene, camera);

    let running = false;
    let rafId = 0;
    let last = 0;
    let frameSkip = false;

    const frame = (now) => {
      if (!running) return;
      rafId = requestAnimationFrame(frame);
      // Version simplifiée : 30 images/s suffisent pour un mouvement aussi lent
      if (simplified && (frameSkip = !frameSkip)) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      uniforms.uTime.value += dt;
      sphere.rotation.y += dt * 0.06;                 // rotation lente et continue
      // Inclinaison vers la souris (interpolée : aucun à-coup)
      sphere.rotation.x += ((-target.y * 0.25) - sphere.rotation.x) * 0.04;
      sphere.rotation.z += ((target.x * 0.12) - sphere.rotation.z) * 0.04;
      uniforms.uMouse.value.lerp(mouseNdc, 0.12);
      render();
    };
    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    };
    const stop = () => { running = false; cancelAnimationFrame(rafId); };

    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(canvas);
    else window.addEventListener('resize', layout, { passive: true });
    layout();
    canvas.classList.add('is-ready');

    if (reducedMotion) { uniforms.uTime.value = 4; render(); return; }

    showMotionToggle();
    motion.subscribe((run) => (run ? start() : stop()));
  }


  /* -----------------------------------------------------------
     11. DÉMARRAGE
     ----------------------------------------------------------- */
  initHeader();
  initSmoothAnchors();
  initMobileMenu();
  initMotionToggle();
  initCursor();
  initMicroInteractions();
  initScrollAnimations();
  initContactForm();

  const whenIdle = (fn) => ('requestIdleCallback' in window
    ? window.requestIdleCallback(fn, { timeout: 2500 })
    : window.setTimeout(fn, 600));

  const onLoaded = () => {
    initHeroVideo();
    whenIdle(initParticles);
  };
  if (document.readyState === 'complete') onLoaded();
  else window.addEventListener('load', onLoaded, { once: true });
})();
