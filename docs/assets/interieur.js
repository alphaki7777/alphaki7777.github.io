/* Le Mans Conciergerie : les animations des pages intérieures. Chargé après maison.js, qui fournit le moteur (window.MZ).
   Chaque effet est indépendant : une page sans l'élément concerné n'exécute rien. */
(() => {
  const { $, $$, anime, EN, borne, lisse, entre, scene, vu, mesure, reveille } = window.MZ;

  /* ---- ouverture : la photo se resserre quand on descend, le titre reste un peu en arrière ---- */
  const tete = $('.mz-ouvre');
  if (tete && anime) {
    const t = $('.mz-ouvre__in', tete), cadre = tete.classList.contains('mz-ouvre--cadre');
    scene(tete, (s, e) => { const v = entre(e.y, s.haut, s.haut + s.h); tete.style.setProperty('--s', v.toFixed(4)); if (!cadre && s.h < e.H * 1.15) { t.style.transform = `translateY(${(v * 110).toFixed(1)}px)`; t.style.opacity = (1 - entre(v, .42, .9)).toFixed(3); } });
  }

  /* ---- feuilles claires et aplat doré : ils arrivent plus étroits, puis prennent toute la largeur ---- */
  if (anime) $$('.mz-feuille, .mz-appel').forEach(f => scene(f, (s, e) => { const v = 1 - lisse(entre(e.y + e.H, s.haut, s.haut + e.H * .7)); f.style.setProperty('--f', v.toFixed(3)); f.classList.toggle('est-pleine', !v); }));

  /* ---- photos des sections : elles s'ouvrent, puis glissent dans leur cadre ---- */
  if (anime) $$('.mz-cadre').forEach(c => { vu(c, () => c.classList.add('est-vu'), .25); scene(c, (s, e) => c.style.setProperty('--p', entre(e.y + e.H, s.haut, s.haut + s.h + e.H).toFixed(4))); });

  /* ---- services : sur ordinateur l'image reste à l'écran et change avec le texte ; sur téléphone chaque service garde la sienne ---- */
  const je = $('.mz-je');
  if (je && anime) {
    const vue = $('.mz-je__v', je), lignes = $$('.mz-je__l>li', je), images = lignes.map(l => $('figure', l)), large = matchMedia('(min-width:981px) and (min-height:560px)'); let milieux = [], ici = -1;
    const range = () => { const l = large.matches; je.classList.toggle('est-fixe', l); images.forEach((f, i) => { if (l) vue.append(f); else lignes[i].prepend(f); }); ici = -1; mesure(); };
    range(); large.addEventListener('change', range);
    scene(je, (s, e) => {
      if (!large.matches) return; const y = e.y + e.H * .5; let n = 0; milieux.forEach((m, i) => { if (m < y) n = i; }); if (n === ici) return; ici = n;
      lignes.forEach((l, i) => l.classList.toggle('est-la', i === n)); images.forEach((f, i) => f.classList.toggle('est-la', i <= n));
    }, { mesure: () => { milieux = lignes.map(l => l.getBoundingClientRect().top + scrollY); ici = -1; } });
    images.forEach(f => vu(f, () => f.classList.add('est-vu'), .2));
  }

  /* ---- la chambre, du départ à l'arrivée : un trait doré balaie l'écran et laisse l'image suivante derrière lui ---- */
  const mini = $('.mz-mini');
  if (mini && anime) {
    const vue = $('.mz-mini__s', mini), etats = $$('.mz-mini__i', mini), trait = $('.mz-mini__t', mini), mots = $$('li', mini), n = etats.length - 1; let ici = -1;
    scene(mini, (s, e) => {
      const course = s.h - vue.offsetHeight, v = entre(e.y, s.haut, s.haut + course) * (n + .3) - .1; let x = 0, o = 0;
      mini.style.setProperty('--e', (1 - lisse(entre(e.y + e.H, s.haut + e.H * .15, s.haut + e.H))).toFixed(3));
      for (let i = 1; i <= n; i++) { const w = lisse(entre(v, i - 1 + .28, i - .02)); etats[i].style.setProperty('--w', w.toFixed(4)); if (w > 0 && w < 1) { x = w; o = Math.min(1, w * 12, (1 - w) * 12); } }
      trait.style.setProperty('--x', x.toFixed(4)); trait.style.setProperty('--o', o.toFixed(2));
      const k = borne(Math.floor(v + .42), 0, n); if (k !== ici) { ici = k; mots.forEach((m, i) => { m.classList.toggle('est-la', i === k); m.classList.toggle('est-passe', i < k); }); }
    });
  }

  /* ---- la maison de Mulsanne : trois colonnes, trois vitesses ---- */
  const tuiles = $('.mz-tuiles');
  if (tuiles && anime) {
    const t = $$('.mz-tuile', tuiles), large = matchMedia('(min-width:701px)');
    scene(tuiles, (s, e) => { const v = entre(e.y + e.H, s.haut, s.haut + s.h + e.H) - .5; t.forEach((f, i) => { const k = large.matches ? [-40, 90, -110][i % 3] : [30, -40][i % 2]; f.style.setProperty('--g', (v * k).toFixed(1)); }); });
  }

  /* ---- fin de page : les lampes s'allument quand la chambre arrive à l'écran ---- */
  const fin = $('.mz-fin:not(.mz-merci)');
  if (fin && anime) {
    vu(fin, () => setTimeout(() => fin.classList.add('est-allume'), 450), .5);
    const ph = $('.mz-fin__ph', fin); scene(fin, (s, e) => { const y = `translateY(${(-15 * entre(e.y + e.H, s.haut, s.haut + s.h + e.H * .3)).toFixed(2)}%)`; $$('img', ph).forEach(i => { i.style.transform = y; }); });
  }

  /* ---- calculateur : mêmes calculs que sur le site officiel, tout reste dans le navigateur ---- */
  $$('[data-calc]').forEach(f => {
    const n = v => new Intl.NumberFormat(EN ? 'en-GB' : 'fr-FR', { maximumFractionDigits: 0 }).format(v).replace(/\s/g, '\u00a0'), eur = v => EN ? '€' + n(v) : n(v) + '\u00a0€', cours = {}; let pret = false;
    const nombre = q => Math.max(0, parseFloat($(q, f).value) || 0);
    const roule = (k, v) => {
      const e = $(`[data-k=${k}]`, f), c = cours[k]; if (!e) return; if (!c || !anime || !pret) { cours[k] = { v, but: v, j: 0 }; e.textContent = eur(v); return; }
      if (c.but === v) return; const de = c.v, t0 = performance.now(), j = ++c.j; c.but = v;
      const pas = t => { if (c.j !== j) return; const x = borne((t - t0) / 480); c.v = x < 1 ? Math.round(de + (v - de) * (1 - (1 - x) ** 3)) : v; e.textContent = eur(c.v); if (x < 1) requestAnimationFrame(pas); }; requestAnimationFrame(pas);
    };
    const calcule = () => { const m = nombre('#k-montant'); roule('com', Math.round(m * .15)); roule('men', Math.round(nombre('#k-nb')) * nombre('#k-type')); roule('cmp', Math.round(m * .22)); };
    f.addEventListener('input', calcule); f.addEventListener('change', calcule); f.addEventListener('submit', e => e.preventDefault()); calcule(); pret = true;
    const d = $('.mz-duel', f); if (d && anime) vu(d, () => d.classList.add('est-vu'), .5);
  });

  /* ---- articles : le sommaire suit la lecture ---- */
  const som = $('.mz-sommaire');
  if (som) {
    const li = $$('li', som), h = li.map(l => document.getElementById($('a', l).hash.slice(1))); let ici = -2, hauts = [];
    scene($('.mz-lecture'), (s, e) => { let n = -1; hauts.forEach((y, i) => { if (y < e.y + e.H * .38) n = i; }); if (n === ici) return; ici = n; li.forEach((l, i) => { l.classList.toggle('est-la', i === n); l.classList.toggle('est-lu', i < n); }); }, { mesure: () => { hauts = h.map(x => x ? x.getBoundingClientRect().top + scrollY : 1e9); ici = -2; } });
  }

  /* ---- blog en anglais : filtres par thème ---- */
  $$('.mz-puces[role=group]').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; $$('button', g).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $$('[data-theme]').forEach(a => { a.hidden = b.dataset.v !== 'tout' && a.dataset.theme !== b.dataset.v; }); mesure();
  }));

  /* ---- listes numérotées qui reprennent à un autre chiffre ---- */
  $$('.mz-texte>ol[start]').forEach(o => o.style.setProperty('--debut', o.start));
  reveille();
})();
