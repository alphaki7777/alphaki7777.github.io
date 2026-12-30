/* Le Mans Conciergerie : tout tourne dans le navigateur, sans bibliothèque ni suivi. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const euros = n => (n < 0 ? '−' : '') + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0€';

  /* ---------- La visite : le défilement déplace la caméra de pièce en pièce ---------- */
  const maison = $('.maison');
  if (maison) {
    const arrets = $$('.arret'), haut = $('.haut'), accroche = $('.accroche'), roman = $('#roman'), eux = $('#eux'), porte = $('.porte'), viseur = $('.viseur'), horloge = $('.horloge'), fil = $('.fil');
    // c, r : colonne et étage ; f : ce que la caméra suit sur petit écran ; x : trajet de Roman ; m : heure en minutes
    const S = [
      { m: 660, x: [1180, 1180], c: 1, r: 2 },
      { m: 675, c: 0, r: 0, f: [420, 960], x: [330, 600] },
      { m: 720, c: 1, r: 0, f: [430, 1080], x: [700, 930] },
      { m: 810, c: 1, r: 1, f: [470, 880], x: [250, 700] },
      { m: 840, c: 0, r: 1, f: [560, 1200], x: [900, 1090] },
      { m: 870, c: 0, r: 2, f: [380, 900], x: [140, 230] },
      { m: 960, c: 1, r: 2, f: [1200, 1480], x: [0, 0] },
      { m: 960 }
    ];
    const pieces = $$('.piece').map(g => ({ g, n: +g.dataset.n, obj: $$('[data-on]', g).map(o => { const [a, b] = o.dataset.on.split('-'); return { o, a: +a || 0, b: b ? +b : 2, sale: o.classList.contains('sale') }; }) })), outils = $$('.outil');
    const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, doux = t => t * t * (3 - 2 * t);
    let L, H, V, tete, bas, haute, tops = [], cam, ici = -1, xr = null, xe = null, tourne = false, dernier = 0, repos;
    const mesurer = () => {
      const b = maison.getBoundingClientRect(); L = b.width; H = b.height; V = innerHeight; tete = haut.offsetHeight; bas = document.documentElement.scrollHeight - $('footer').getBoundingClientRect().top - scrollY;
      tops = arrets.map(a => a.getBoundingClientRect().top + scrollY); haute = L <= 940;
    };
    // cadre = centre et largeur de la vue, en unités du dessin
    const entiere = fin => {
      const t = accroche.getBoundingClientRect().bottom + scrollY - tops[0] + tete;
      const z = fin ? [16, tete + 14, L - 16, Math.max(tete + 200, V - bas)] : haute ? [16, Math.min(t + 14, V - 250), L - 16, V - (L <= 680 ? 100 : 40)] : [L * .52, tete + 20, L - 34, V - 44];
      const k = Math.min((z[2] - z[0]) / (haute ? 3900 : 4300), (z[3] - z[1]) / 4000);
      return { x: 1660 - ((z[0] + z[2]) / 2 - L / 2) / k, y: 2990 - (z[3] - H / 2) / k, w: L / k };
    };
    const piece = (s, p) => {
      const w = borne(L / H * 1060, 780, 1700), h = w * H / L, k = L / w, large = w > 1500;
      const fx = mix(s.f[0], s.f[1], p), dehors = s.c === 1 && s.r === 2;
      const x = large ? (dehors ? 1010 : 800) : borne(fx, w / 2 - 50, 1650 - w / 2 + (dehors ? 260 : 0));
      const y = h <= 1100 ? 978 - h / 2 : 500 + ((L <= 680 ? 76 : 0) - tete) / 2 / k;
      return { x: s.c * 1600 + x, y: s.r * 1000 + y, w };
    };
    const vue = (k, p) => k === 0 ? entiere(false) : k === 7 ? entiere(true) : piece(S[k], p);
    const trajet = (a, b, t) => {
      if (Math.abs(Math.log(a.w / b.w)) < .05) return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), w: mix(a.w, b.w, t) * (1 + .16 * Math.sin(Math.PI * t)) };
      const w = Math.exp(mix(Math.log(a.w), Math.log(b.w), t)), q = (w - b.w) / (a.w - b.w); return { x: mix(b.x, a.x, q), y: mix(b.y, a.y, q), w };
    };
    const lire = () => {
      const y = scrollY; let k = 0, t = 1;
      for (let i = 1; i < tops.length; i++) { const u = borne((y - tops[i] + V * .9) / (V * .66)); if (u > 0) { k = i; t = calme ? 1 : u; } }
      const p = i => i === 0 ? borne(y / (V * .6)) : borne((y - tops[i] + V * .3) / (V * .62));
      const but = k && t < 1 ? trajet(vue(k - 1, 1), vue(k, 0), doux(t)) : vue(k, p(k));
      const n = k && t < .5 ? k - 1 : k; let m = S[0].m;
      for (let i = 1; i < tops.length; i++) { const de = tops[i - 1] + (i > 1 ? V * .4 : 0), a = tops[i] - V * .25; m = mix(m, S[i].m, borne((y - de) / Math.max(1, a - de))); }
      return { but, n, p: p(n), m };
    };
    const image = ms => {
      const { but, n, p, m } = lire(), dt = Math.min(50, ms - dernier || 16); dernier = ms;
      const e = calme || !cam ? 1 : 1 - Math.exp(-dt / 85);
      if (!cam) cam = { ...but };
      else { cam.x += (but.x - cam.x) * e; cam.y += (but.y - cam.y) * e; cam.w *= Math.pow(but.w / cam.w, e); }
      const h = cam.w * H / L, x = cam.x - cam.w / 2, y = cam.y - h / 2;
      maison.setAttribute('viewBox', `${x.toFixed(1)} ${y.toFixed(1)} ${cam.w.toFixed(1)} ${h.toFixed(1)}`);
      // les pièces hors champ ne sont pas dessinées
      pieces.forEach(q => {
        const s = S[q.n], px = s.c * 1600, py = s.r * 1000, vu = px < x + cam.w && px + 1600 > x && py < y + h && py + 1000 > y; if (vu !== q.vu) { q.vu = vu; q.g.style.display = vu ? '' : 'none'; }
        const r = q.n < n ? 1 : q.n > n ? 0 : p; q.obj.forEach(o => { const on = r >= o.a && r <= o.b; if (on !== o.on) { o.on = on; o.o.classList.toggle('on', on); if (o.sale) o.o.classList.toggle('non', !on); } });
      });
      const s = S[n], but_r = s.x ? s.c * 1600 + mix(s.x[0], s.x[1], doux(p)) : 0, but_e = n === 0 ? mix(3560, 4150, p) : mix(3900, 2830, doux(p));
      if (n !== ici) {
        ici = n; xr = but_r; xe = but_e; outils.forEach(o => o.classList.toggle('on', +o.dataset.k === n)); $('.salut').classList.toggle('on', n === 0); $('.plie').classList.toggle('non', n === 0);
        roman.style.display = n >= 6 ? 'none' : ''; eux.style.display = n === 0 || n >= 6 ? '' : 'none'; porte.classList.toggle('fermee', n > 0 && n < 6); $('.halo').classList.toggle('on', n === 6);
        if (!calme && n && n < 6) roman.animate([{ opacity: 0 }, { opacity: 1 }], 350);
      }
      if (n === 7) { xe = 2830; }
      const dr = but_r - xr, de = but_e - xe; xr += dr * e; xe += de * e;
      roman.style.transform = `translate(${xr.toFixed(1)}px,${(s.r ?? 2) * 1000 + 935}px)`; eux.style.transform = `translate(${xe.toFixed(1)}px,2935px)`;
      if (Math.abs(dr) + (n === 0 || n === 6 ? Math.abs(de) : 0) > 6) { maison.classList.add('bouge'); clearTimeout(repos); repos = setTimeout(() => maison.classList.remove('bouge'), 220); }
      if (n === 5) { viseur.style.opacity = borne(p * 8) * borne((.72 - p) * 12); viseur.setAttribute('transform', `translate(${mix(560, 860, p).toFixed(0)} ${mix(420, 520, p).toFixed(0)})`); }
      const mm = Math.round(m / 5) * 5; horloge.textContent = `${Math.floor(mm / 60)}\u00a0h\u00a0${String(mm % 60).padStart(2, '0')}`; fil.style.setProperty('--j', ((m - 660) / 300).toFixed(4));
      const fini = Math.abs(but.x - cam.x) + Math.abs(but.y - cam.y) < cam.w * .0006 && Math.abs(but.w / cam.w - 1) < .0006 && Math.abs(dr) < 1 && Math.abs(de) < 1;
      if (fini) tourne = false; else requestAnimationFrame(image);
    };
    const lancer = () => { if (!tourne) { tourne = true; dernier = performance.now(); requestAnimationFrame(image); } };
    const refaire = () => { mesurer(); lancer(); };
    addEventListener('scroll', lancer, { passive: true }); addEventListener('resize', refaire);
    new ResizeObserver(refaire).observe($('main')); document.fonts?.ready.then(refaire); refaire();
  }

  /* ---------- Qui fait quoi : les tâches changent de colonne ---------- */
  const partage = $('.partage');
  if (partage) {
    const vous = $('.vous ul', partage), a = $('.moi-col ul', partage), boutons = $$('[data-mode]');
    const taches = $$('li:not([data-garde])', a);
    const poser = (avec, anime) => {
      const avant = new Map(taches.map(t => [t, t.getBoundingClientRect()]));
      taches.forEach(t => (avec ? a : vous).append(t));
      $('.vous b', partage).textContent = $$('li', vous).length; $('.moi-col b', partage).textContent = $$('li', a).length;
      boutons.forEach(b => b.setAttribute('aria-pressed', String((b.dataset.mode === 'avec') === avec)));
      if (!anime || calme) return;
      taches.forEach((t, k) => {
        const p = avant.get(t), q = t.getBoundingClientRect();
        t.animate([{ transform: `translate(${p.left - q.left}px,${p.top - q.top}px)`, zIndex: 2 }, { transform: 'none', zIndex: 2 }], { duration: 620, delay: k * 55, easing: 'cubic-bezier(.3,.9,.3,1)', fill: 'backwards' });
      });
    };
    let touche = false;
    boutons.forEach(b => b.addEventListener('click', () => { touche = true; poser(b.dataset.mode === 'avec', true); }));
    if (!calme) {
      // hauteur bloquée sur la liste la plus longue : la page ne saute pas quand les tâches changent de colonne
      poser(false, false); partage.style.minHeight = partage.offsetHeight + 'px'; addEventListener('resize', () => { partage.style.minHeight = ''; }, { once: true });
      const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); setTimeout(() => { if (!touche) poser(true, true); }, 900); } }, { threshold: .45 });
      o.observe(partage);
    }
  }

  /* ---------- Calcul du mois ---------- */
  const calc = $('.calc');
  if (calc) {
    const TAUX = .18, MENAGE = { Studio: 55, T2: 70, T3: 90 };
    const maj = () => {
      const m = +calc.montant.value, n = +calc.sejours.value, f = MENAGE[calc.logement.value], voyageur = calc.payeur.value === 'voyageur';
      const com = m * TAUX, men = n * f, reste = m - com - (voyageur ? 0 : men), total = Math.max(m, com + (voyageur ? 0 : men));
      $('#o-montant').value = euros(m); $('#o-sejours').value = n; $('#o-reste').value = euros(reste);
      $('#o-com').textContent = euros(com); $('#o-men').textContent = euros(men);
      $('#l-men').textContent = `Ménage et linge : ${n} × ${f} €` + (voyageur ? ', réglés par les voyageurs' : '');
      $('.b1').style.width = Math.max(0, reste) / total * 100 + '%'; $('.b2').style.width = com / total * 100 + '%'; $('.b3').style.width = (voyageur ? 0 : men / total * 100) + '%';
      $$('input[type=range]', calc).forEach(r => r.style.setProperty('--v', (r.value - r.min) / (r.max - r.min) * 100 + '%'));
    };
    calc.addEventListener('input', maj); calc.addEventListener('submit', e => e.preventDefault()); maj();
  }

  /* ---------- Le prix suit la demande (schéma, sans valeur réelle) ---------- */
  const nuits = $('.nuits');
  if (nuits) {
    const S = {
      calme: [[.34, .32, .31, .32, .36, .5, .48, .34, .32, .31, .32, .36, .5, .47], 'Peu de demande : le prix baisse pour rester attractif, sans jamais passer sous votre minimum.'],
      weekend: [[.36, .35, .37, .44, .68, .82, .5, .36, .35, .37, .44, .7, .85, .52], 'Les nuits de fin de semaine sont plus demandées : elles montent, les autres restent sages.'],
      course: [[.44, .5, .58, .7, .8, .88, .92, .95, .98, 1, 1, .98, .9, .5], 'La ville se remplit : le prix monte à l’approche de la course, puis redescend.']
    };
    const barres = $$('i', nuits), b = $$('.choix button');
    const mettre = k => { S[k][0].forEach((h, j) => { barres[j].style.setProperty('--h', h); barres[j].style.transitionDelay = calme ? '0s' : j * 22 + 'ms'; barres[j].classList.toggle('fort', h > .6); }); $('.graphe [role=status]').textContent = S[k][1]; b.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.k === k))); };
    b.forEach(x => x.addEventListener('click', () => mettre(x.dataset.k)));
    mettre('calme');
    if (!calme) { const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); setTimeout(() => $('.choix [data-k=calme]').getAttribute('aria-pressed') === 'true' && mettre('course'), 1100); } }, { threshold: .6 }); o.observe(nuits); }
  }

  /* ---------- Les trois étapes se tracent à l'arrivée ---------- */
  const etapes = $('.etapes');
  if (etapes && !calme) { etapes.classList.add('attend'); const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); etapes.classList.remove('attend'); } }, { threshold: .4 }); o.observe(etapes); }

  /* ---------- Offre limitée dans le temps ---------- */
  $$('[data-fin]').forEach(e => { if (new Date() > new Date(e.dataset.fin + 'T23:59:59')) e.remove(); });

  /* ---------- Menu : section en cours ---------- */
  const liens = $$('.haut nav a[href^="#"]');
  if (liens.length) {
    const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) liens.forEach(l => l.classList.toggle('ici', l.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50%' });
    $$('section[id]').forEach(s => o.observe(s));
  }

  /* ---------- Formulaire ---------- */
  const form = $('form.carte');
  if (form) {
    form.noValidate = true;
    const etat = $('.etat', form), bouton = $('button', form);
    const verifier = c => {
      const ok = c.checkValidity(), boite = c.closest('.champ'); $('.faute', boite)?.remove(); c.toggleAttribute('aria-invalid', false);
      if (!ok) { const f = document.createElement('span'); f.className = 'faute'; f.id = c.id + '-e'; f.textContent = c.dataset.faute; boite.append(f); c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', f.id); } else c.removeAttribute('aria-describedby'), c.removeAttribute('aria-invalid');
      return ok;
    };
    const champs = $$('[required]', form);
    // l'erreur s'efface dès la frappe : si elle attendait la sortie du champ, la page bougerait sous le clic suivant
    champs.forEach(c => c.addEventListener('input', () => c.hasAttribute('aria-invalid') && verifier(c)));
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const faux = champs.filter(c => !verifier(c));
      if (faux.length) { faux[0].focus(); etat.textContent = ''; return; }
      bouton.disabled = true; etat.textContent = 'Envoi…';
      try {
        const r = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
        if (!r.ok) throw 0;
        form.reset(); etat.textContent = 'Bien reçu, merci. Je vous rappelle sous 24 h pour fixer la visite.';
      } catch (x) { etat.textContent = 'L’envoi a échoué. Votre message est toujours là : réessayez, ou appelez-moi au 07 70 88 31 62.'; }
      bouton.disabled = false;
    });
  }
})();
