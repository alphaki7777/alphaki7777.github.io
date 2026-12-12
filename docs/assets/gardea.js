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

  if (still) {
    tls.forEach(tl => { tl.style.setProperty('--tl', 1); all('.tl__i', tl).forEach(li => li.classList.add('is-on')); });
    all('.start__i').forEach(li => li.classList.add('is-in'));
    addEventListener('scroll', onScrollNav, { passive: true }); onScrollNav();
    return;
  }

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

  let tick = false;
  const onScroll = () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; drawTl(); onScrollNav(); }); };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
  drawTl(); onScrollNav();
})();
