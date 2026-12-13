/* Le Mans Conciergerie : offre de lancement, avis Google, calculateur des tarifs. Le reste (menu, formulaires, animations) : assets/kit. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EN = /^en/i.test(document.documentElement.lang);
  const fmt = n => EN ? '€' + new Intl.NumberFormat('en-GB').format(Math.round(n))
    : new Intl.NumberFormat('fr-FR').format(Math.round(n)).replace(/\s/g, ' ') + ' €';
  // offre de lancement : retirée après la date de data-offre-fin (outils/config.py)
  const fin = document.body.dataset.offreFin;
  if (!fin || new Date() > new Date(fin + 'T23:59:59')) $$('[data-offre-lancement]').forEach(b => b.remove());
  // avis Google : rien ne s'affiche tant que GOOGLE_REVIEWS_URL est vide
  const url = document.body.dataset.reviews;
  if (url) $$('[data-google-reviews]').forEach(b => { $('a', b).href = url; b.hidden = false; });
  // calculateur : tout est calculé dans le navigateur, rien n'est envoyé
  $$('[data-calc]').forEach(f => {
    const n = id => Math.max(0, +$(id, f).value || 0);
    const draw = () => {
      const m = n('#k-montant'), nb = Math.round(n('#k-nb')), forfait = +$('#k-type', f).value;
      $('[data-k=com]', f).textContent = fmt(m * .15);
      $('[data-k=men]', f).textContent = fmt(nb * forfait);
      $('[data-k=cmp]', f).textContent = fmt(m * .22);
    };
    f.addEventListener('input', draw); f.addEventListener('change', draw); f.addEventListener('submit', e => e.preventDefault()); draw();
  });
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
})();
/* Accueil (12/12/2026) : apparitions au défilement, curseur avant / après, déroulé qui se remplit, messages du compte rendu, en-tête au défilement.
   Rien n'est caché sans JavaScript ; sous prefers-reduced-motion, tout est affiché d'emblée et rien ne bouge. */
(() => {
  const all = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  const vh = () => window.innerHeight || 800;

  // en-tête : une ombre dès qu'on quitte le haut de la page
  const nav = document.querySelector('.nav');
  const onScrollNav = () => { if (nav) nav.classList.toggle('is-scrolled', scrollY > 8); };

  // curseur avant / après
  all('[data-cmp]').forEach(c => {
    const r = c.querySelector('.cmp__range'); let touched = false;
    const set = v => c.style.setProperty('--pos', v + '%');
    r.addEventListener('input', () => { touched = true; set(r.value); });
    if (still) return;
    // une seule fois, quand il arrive à l'écran : le curseur glisse pour montrer qu'on peut le bouger
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const keys = [[0, 50], [450, 28], [1100, 72], [1600, 50]];
      const ease = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
      let t0 = 0;
      const step = now => {
        if (touched) return;
        if (!t0) t0 = now;
        const t = now - t0, i = keys.findIndex(k => k[0] > t);
        if (i === -1) { set(50); r.value = 50; return; }
        const [ta, va] = keys[i - 1], [tb, vb] = keys[i], v = va + (vb - va) * ease((t - ta) / (tb - ta));
        set(v.toFixed(1)); r.value = Math.round(v); requestAnimationFrame(step);
      };
      setTimeout(() => requestAnimationFrame(step), 400);
    }, { threshold: .6 });
    io.observe(c);
  });

  // déroulé heure par heure
  const tls = all('[data-tl]');
  const drawTl = () => tls.forEach(tl => {
    const r = tl.getBoundingClientRect(), mark = vh() * .62;
    tl.style.setProperty('--tl', Math.max(0, Math.min(1, (mark - r.top) / r.height)).toFixed(3));
    all('.tl__i', tl).forEach(li => li.classList.toggle('is-on', li.getBoundingClientRect().top + 8 < mark));
  });

  // articles du blog : une fine barre en haut de l'écran suit la lecture
  const art = document.querySelector('main .prose');
  if (art && /\/blog\//.test(location.pathname)) {
    const bar = document.createElement('div'); bar.className = 'read-bar'; bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    const drawBar = () => { const r = art.getBoundingClientRect(); bar.style.transform = `scaleX(${Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - vh() * .6))).toFixed(3)})`; };
    addEventListener('scroll', () => requestAnimationFrame(drawBar), { passive: true }); drawBar();
  }

  if (still) {
    tls.forEach(tl => { tl.style.setProperty('--tl', 1); all('.tl__i', tl).forEach(li => li.classList.add('is-on')); });
    all('.start__i').forEach(li => li.classList.add('is-in'));
    addEventListener('scroll', onScrollNav, { passive: true }); onScrollNav();
    return;
  }

  // toutes les pages : les blocs de contenu sous l'ouverture apparaissent au défilement (titres, cartes, lignes de liste, questions, articles)
  const SEL = 'main > section:not(.hero) .wrap > :not(.grid):not(script):not(style), main > section:not(.hero) .grid > *, main .rows > li, main .faq > .faq__item, main .posts > li, main .prose > :is(h2, h3, p, ul, ol, figure, .toc, .article-cta), main .card';
  const cand = all(SEL).filter(el => !el.closest('.hero, form, [data-moment], .phone, .tl, .cmp, .nav, footer') && !el.hasAttribute('data-rv') && el.offsetParent !== null);
  cand.filter(el => !cand.some(o => o !== el && el.contains(o)) && !el.querySelector('[data-rv]')).forEach(el => el.setAttribute('data-rv', ''));

  // apparitions : ce qui est déjà à l'écran reste visible, le reste apparaît en cascade
  const items = all('[data-rv]');
  items.forEach(el => { if (el.getBoundingClientRect().top < vh()) el.classList.add('is-in'); });
  items.forEach(el => {
    const sib = [...el.parentElement.children].filter(x => x.hasAttribute('data-rv'));
    if (sib.length > 1) el.style.setProperty('--rv-d', Math.min(sib.indexOf(el), 6) * 0.08 + 's');
  });
  html.classList.add('rv-on');
  const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); rv.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .12 });
  items.forEach(el => { if (!el.classList.contains('is-in')) rv.observe(el); });

  // compte rendu : les messages arrivent l'un après l'autre
  all('[data-phone]').forEach(p => {
    const msgs = all('.msg', p);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      msgs.forEach((m, i) => setTimeout(() => m.classList.add('is-in'), 300 + i * 650));
    }, { threshold: .45 });
    io.observe(p);
  });

  // provenance de la demande (publicité, réseau, fiche Google…) jointe au formulaire.
  // Lue dans l'adresse de la page et le site d'origine, sans cookie ni stockage dans le navigateur.
  all('form[data-endpoint]').forEach(f => {
    const q = new URLSearchParams(location.search);
    const utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => q.get(k)).filter(Boolean).join(' / ');
    let ref = '';
    try { const r = document.referrer && new URL(document.referrer); if (r && r.host !== location.host) ref = r.host; } catch (e) {}
    const i = document.createElement('input');
    i.type = 'hidden'; i.name = 'provenance'; i.value = utm || (ref ? 'site : ' + ref : 'direct ou navigation interne');
    f.appendChild(i);
  });

  // mesure d'audience (Plausible ou Umami, sans cookie) : clics « Appeler », « WhatsApp » et formulaires envoyés.
  // Ne fait rien tant que l'outil n'est pas activé (outils/config.py, STATS).
  const track = (name, tries = 0) => {
    if (window.umami && window.umami.track) return window.umami.track(name);
    if (window.plausible) return window.plausible(name);
    if (tries < 20 && document.querySelector('script[data-website-id]')) setTimeout(() => track(name, tries + 1), 250);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const h = a.getAttribute('href');
    if (h.startsWith('tel:')) track('Appeler');
    else if (/wa\.me|whatsapp/i.test(h)) track('WhatsApp');
  });
  if (document.querySelector('[data-form-sent]')) track('Formulaire envoyé');

  let tick = false;
  const onScroll = () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; drawTl(); onScrollNav(); }); };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
  drawTl(); onScrollNav();
})();
