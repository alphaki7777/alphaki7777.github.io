/* Le Mans Conciergerie : les animations de l'accueil (le film de la chambre, puis un effet par section).
   Rien n'est retenu ni accéléré : la page suit exactement le défilement du visiteur. */
(() => {
  const { $, $$, E, anime, EN, borne, lisse, entre, scene, vu, souris, reveille } = window.MZ;

  /* ---------- le film : la même chambre, de 11 h à 16 h ---------- */
  const film = $('.mz-film');
  if (film && anime) {
    const sc = $('.mz-film__scene', film), cadre = $('.mz-film__cadre', film), toile = $('canvas', cadre), ctx = toile.getContext('2d', { alpha: false }), net = $('.mz-film__net', cadre);
    const intro = $('.mz-film__intro', film), titre = $('.mz-film__titre', film), heure = $('.mz-heure', film), colonnes = $$('i', heure), pas = $$('.mz-film__pas>li', film), bas = $('.mz-film__bas', film), defile = $('.mz-film__defile', film);
    const reperes = $$('.mz-film__temps a', film), points = $$('.mz-film__points i', film), compteur = $('[data-points]', film), tel = $('.mz-tel', film), place = $('.mz-tel__photo', film), eclair = $('.mz-film__eclair', film);
    const U = parseFloat(film.style.getPropertyValue('--U')), dossier = film.dataset.dossier, version = '?v=' + film.dataset.v, haut = matchMedia('(max-aspect-ratio:1/1)');
    // position dans le défilement → numéro d'image (0 à 207)
    const CLES = [[0, 0], [1.5, 0], [2.6, 20], [3.5, 50], [4.45, 90], [4.9, 90], [5.8, 132], [6.1, 132], [6.8, 165], [7.1, 165], [7.9, 171], [8.15, 171], [8.9, 177], [9.75, 177], [10.75, 207], [U, 207]], PALIERS = [0, 42, 90, 132, 165, 177, 207], MINUTES = [660, 675, 720, 810, 840, 870, 960]; // à chaque palier, l'heure de l'horloge au mur
    const numero = u => { let i = 1; while (i < CLES.length - 1 && u > CLES[i][0]) i++; const [a, x] = CLES[i - 1], [b, y] = CLES[i]; return x + (y - x) * entre(u, a, b); };
    const minute = f => { let i = 1; while (i < PALIERS.length - 1 && f > PALIERS[i]) i++; return MINUTES[i - 1] + (MINUTES[i] - MINUTES[i - 1]) * entre(f, PALIERS[i - 1], PALIERS[i]); };
    const bornes = pas.map(p => [+p.dataset.a, +p.dataset.b]); let affichee = '';
    const eco = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));

    /* les images du film : un seul fichier par format, lu au fil de l'eau ; les images sont décodées à la demande et oubliées ensuite */
    let paquet = null, dessinee = '';
    const MAX = souris.matches ? 34 : 20;
    const ouvre = async k => {
      const p = { k, dispo: [], octets: null, debut: [], cache: new Map(), encours: new Set(), ok: false }; paquet = p; dessinee = '';
      try {
        const index = await (await fetch(`${dossier}film-${k}.json${version}`)).json(); const total = index.images.reduce((s, x) => s + x[1], 0);
        toile.width = index.l; toile.height = index.h; p.octets = new Uint8Array(total); let o = 0; index.images.forEach(([n, t]) => { p.debut.push([n / 10, o, o + t]); o += t; });
        const lit = (await fetch(`${dossier}film-${k}.bin${version}`)).body.getReader(); let recu = 0, i = 0;
        for (;;) {
          const { done, value } = await lit.read(); if (done || paquet !== p) { if (!done) lit.cancel(); break; }
          p.octets.set(value, recu); recu += value.length; let neuf = false;
          while (i < p.debut.length && p.debut[i][2] <= recu) { p.dispo.push(p.debut[i]); i++; neuf = true; }
          if (neuf) { p.dispo.sort((a, b) => a[0] - b[0]); p.ok = true; reveille(); }
        }
      } catch (e) { /* pas de film : les images fixes prennent le relais */ }
    };
    const proche = (d, f) => { let a = 0, b = d.length - 1; while (a < b) { const m = (a + b) >> 1; if (d[m][0] < f) a = m + 1; else b = m; } return a > 0 && f - d[a - 1][0] < d[a][0] - f ? a - 1 : a; };
    const decode = (p, x) => {
      if (!x || p.cache.has(x[0]) || p.encours.has(x[0]) || p.encours.size > 5) return; p.encours.add(x[0]);
      createImageBitmap(new Blob([p.octets.subarray(x[1], x[2])], { type: 'image/webp' })).then(b => {
        p.encours.delete(x[0]); if (paquet !== p) return b.close(); p.cache.set(x[0], b); reveille();
        if (p.cache.size > MAX) { let pire = null, d = -1; for (const n of p.cache.keys()) { const e = Math.abs(n - f0); if (e > d) { d = e; pire = n; } } p.cache.get(pire).close(); p.cache.delete(pire); }
      }).catch(() => p.encours.delete(x[0]));
    };
    let f0 = 0, sens = 1;
    let repos = 0; // 0 : en mouvement, 1 : arrêté
    const dessine = f => {
      const p = paquet; if (!p || !p.ok) return false; const d = p.dispo, i = proche(d, f);
      sens = f > f0 ? 1 : f < f0 ? -1 : sens; f0 = f;
      decode(p, d[i]); for (let n = 1; n <= 8; n++) decode(p, d[i + n * sens]); decode(p, d[i - sens]);
      let a = null, b = null; for (const n of p.cache.keys()) { if (n <= f && (a === null || n > a)) a = n; if (n >= f && (b === null || n < b)) b = n; }
      if (a === null) a = b; if (b === null) b = a; if (a === null) return true;
      let fondu = b > a && b - a <= 2 ? borne(((f - a) / (b - a) - .5) * 1.7 + .5) : 0; fondu += (Math.round(fondu) - fondu) * repos; // deux images voisines se fondent pendant le mouvement ; à l'arrêt, une seule reste
      const seul = fondu ? a : f - a <= b - f ? a : b, cle = seul + '/' + fondu.toFixed(2);
      if (cle !== dessinee) {
        ctx.globalAlpha = 1; ctx.drawImage(p.cache.get(seul), 0, 0, toile.width, toile.height); if (fondu > .02) { ctx.globalAlpha = fondu; ctx.drawImage(p.cache.get(b), 0, 0, toile.width, toile.height); }
        dessinee = cle; toile.classList.add('est-la');
      }
      return p.encours.size > 0 || Math.abs(d[i][0] - f) > .8 && !p.cache.has(d[i][0]);
    };

    /* à chaque arrêt de l'image, une photo en haute définition se pose dessus */
    let nets = {};
    const nette = (k, n) => {
      if (nets[n]) return nets[n]; const g = devicePixelRatio * cadre.clientWidth, im = new Image(), l = k === 'haut' ? (g > 800 ? 1080 : 720) : (g > 1400 ? 1920 : 1280);
      im.alt = ''; im.decoding = 'async'; im.src = `${dossier}${k}-${String(n * 10).padStart(4, '0')}-${l}.webp`; im.onload = reveille; net.append(im); return (nets[n] = im);
    };
    const leger = () => !paquet || !paquet.ok;
    const pose = (f, immobile) => {
      const k = haut.matches ? 'haut' : 'large';
      if (leger()) { let m = 0; PALIERS.forEach((n, i) => { if (f >= n - (i ? (n - PALIERS[i - 1]) * .45 : 0)) m = i; }); PALIERS.forEach((n, i) => { if (Math.abs(i - m) < 2) nette(k, n).classList.toggle('est-la', i === m); else if (nets[n]) nets[n].classList.remove('est-la'); }); return; }
      PALIERS.forEach(n => { const d = Math.abs(f - n); if (d < 26) nette(k, n); if (nets[n]) nets[n].classList.toggle('est-la', immobile && d < .25 && nets[n].complete); });
    };

    /* la photo envoyée : l'image quitte la pièce et vient se ranger dans le message */
    const vol = document.createElement('div'); vol.className = 'mz-film__vol'; vol.setAttribute('aria-hidden', 'true'); sc.append(vol); const volImg = new Image(4, 3); volImg.alt = ''; vol.append(volImg);
    let but = { x: 0, y: 0, l: 1, h: 1 }, pas1 = 1, photoPrete = false;
    const prepare = () => { if (photoPrete) return; photoPrete = true; const u = `${dossier}${haut.matches ? 'haut' : 'large'}-1770-${haut.matches ? 720 : 1280}.webp`; volImg.src = u; place.style.backgroundImage = `url("${u}")`; };
    const mesureFilm = s => {
      pas1 = (film.offsetHeight - sc.offsetHeight) / U; const t = tel.style.transform; tel.style.transform = `translateY(${haut.matches ? '0' : '-50%'})`;
      const a = sc.getBoundingClientRect(), r = place.getBoundingClientRect(); but = { x: r.left - a.left, y: r.top - a.top, l: r.width || 1, h: r.height || 1, L: a.width, H: a.height }; tel.style.transform = t;
      vol.style.width = but.l + 'px'; vol.style.height = but.h + 'px';
    };
    let uL = -1, etape = -2, avantU = 0, px = 0, py = 0, bx = 0, by = 0;
    const flash = () => { eclair.getAnimations().forEach(a => a.cancel()); eclair.animate([{ opacity: 0 }, { opacity: .92, offset: .16 }, { opacity: 0 }], { duration: 620, easing: 'ease-out' }); };
    const montre = (el, o, y) => { el.style.opacity = o.toFixed(3); el.style.transform = y ? `translateY(${y.toFixed(1)}px)` : ''; };

    scene(film, (s, e) => {
      const u = borne((e.y - s.haut) / pas1, 0, U); if (uL < 0 || Math.abs(u - uL) > 4) uL = u; else uL += (u - uL) * (1 - Math.exp(-e.dt / 95)); if (Math.abs(u - uL) < .0012) uL = u;
      const f = numero(uL), immobile = uL === u && Math.abs(e.v) < .02; repos = immobile ? Math.min(1, repos + e.dt / 220) : 0; const suite = dessine(f) || repos < 1; pose(f, Math.abs(u - uL) < .02);
      // titre de la page
      const sI = lisse(entre(uL, .32, .82)); montre(intro, 1 - sI, -70 * sI); intro.style.visibility = sI > .995 ? 'hidden' : ''; 
      // « Entre deux voyageurs »
      const tE = lisse(entre(uL, .82, 1.05)), tS = lisse(entre(uL, 1.48, 1.66)); montre(titre, tE * (1 - tS), 46 * (1 - tE) - 46 * tS);
      // les sept moments
      let ici = -1; bornes.forEach(([a, b], i) => {
        const oE = lisse(entre(uL, a, a + .2)), oS = i < pas.length - 1 ? lisse(entre(uL, b - .16, b)) : 0; montre(pas[i], oE * (1 - oS), 34 * (1 - oE) - 26 * oS); pas[i].classList.toggle('est-la', oE * (1 - oS) > .5); if (uL >= a) ici = i;
        reperes[i].style.setProperty('--v', entre(uL, a, Math.min(b, U)).toFixed(3));
      });
      if (ici !== etape) { etape = ici; heure.style.opacity = ici < 0 ? 0 : 1; heure.style.transition = 'opacity .4s'; reperes.forEach((r, i) => { r.classList.toggle('est-la', i === ici); if (i === ici) r.setAttribute('aria-current', 'step'); else r.removeAttribute('aria-current'); }); }
      const mn = Math.round(minute(f) / 5) * 5, hm = String(Math.floor(mn / 60)).padStart(2, '0') + String(mn % 60).padStart(2, '0'); if (hm !== affichee) { affichee = hm; [...hm].forEach((c, i) => colonnes[i].style.setProperty('--n', c)); } // les chiffres suivent l'horloge
      bas.classList.toggle('est-la', uL > .7);
      // vingt points vérifiés
      const n = uL > 8.1 ? 0 : Math.round(points.length * entre(uL, 7.18, 7.82)); points.forEach((p, i) => p.classList.toggle('est-la', i < n)); const c = String(uL > 8.1 ? points.length : n); if (compteur.textContent !== c) compteur.textContent = c;
      // l'envoi des photos
      if (uL > 6 && uL < 10.2) prepare();
      const tel1 = lisse(entre(uL, 8.2, 8.55)), tel2 = lisse(entre(uL, 9.68, 9.95)); tel.style.opacity = tel1 > 0 && tel2 < 1 ? 1 : 0; sc.classList.toggle('est-tel', tel1 > .3 && tel2 < .7);
      tel.style.transform = `translateY(calc(${haut.matches ? '0%' : '-50%'} + ${((1 - tel1) * e.H * .8 + tel2 * e.H * .8).toFixed(1)}px)) rotate(${((1 - tel1) * 7 + tel2 * -5).toFixed(2)}deg)`;
      if (avantU < 8.6 && uL >= 8.6 && uL < 9.4) flash(); avantU = uL;
      const v = lisse(entre(uL, 8.62, 9.08)), enVol = uL >= 8.6 && v < 1; vol.style.opacity = enVol ? 1 : 0;
      if (enVol) { const g = Math.max(but.L / but.l, but.H / but.h), k = g + (1 - g) * v, x = (but.L - but.l * g) / 2 * (1 - v) + but.x * v, y = (but.H - but.h * g) / 2 * (1 - v) + but.y * v; vol.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${k.toFixed(4)})`; vol.style.borderRadius = (15 / Math.max(1, k * .55)).toFixed(1) + 'px'; }
      place.style.opacity = v >= 1 ? 1 : 0; const bul = $$('.mz-tel__b', tel), vig = $$('.mz-tel__p', tel); if (bul[0]) bul[0].classList.toggle('est-la', uL > 8.46); vig.forEach(x => x.classList.toggle('est-la', uL > 9.1)); if (bul[1]) bul[1].classList.toggle('est-la', uL > 9.26);
      // la caméra suit un peu la souris
      px += (bx - px) * .07; py += (by - py) * .07; cadre.style.setProperty('--px', (px * -14).toFixed(2) + 'px'); cadre.style.setProperty('--py', (py * -8).toFixed(2) + 'px');
      return uL !== u || suite || Math.abs(bx - px) + Math.abs(by - py) > .004;
    }, { marge: 0, mesure: mesureFilm });

    if (souris.matches) sc.addEventListener('pointermove', ev => { bx = ev.clientX / E.L * 2 - 1; by = ev.clientY / E.H * 2 - 1; reveille(); }, { passive: true });
    // au clavier : si le focus arrive sur un bouton du film qui n'est pas à l'écran, on va le montrer
    film.addEventListener('focusin', ev => { const li = ev.target.closest('.mz-film__pas>li'); if (li && !li.classList.contains('est-la')) { const i = pas.indexOf(li); scrollTo({ top: film.offsetTop + (bornes[i][0] + (Math.min(bornes[i][1], U) - bornes[i][0]) * .85) * pas1 }); } });
    let lance = false; const lanceFilm = () => { if (lance || eco || !('createImageBitmap' in window)) return; lance = true; ouvre(haut.matches ? 'haut' : 'large'); };
    ['scroll', 'pointermove', 'touchstart', 'keydown'].forEach(n => addEventListener(n, lanceFilm, { once: true, passive: true }));
    const bientot = () => setTimeout(lanceFilm, 350); if (document.readyState === 'complete') bientot(); else addEventListener('load', bientot);
    haut.addEventListener('change', () => { net.textContent = ''; nets = {}; photoPrete = false; toile.classList.remove('est-la'); if (lance) ouvre(haut.matches ? 'haut' : 'large'); window.MZ.mesure(); });
  }

  /* ---------- bande de mots : elle avance seule et accélère avec le défilement ---------- */
  const bande = $('.mz-bande');
  if (bande && anime) {
    const rangs = $$('.mz-bande__r', bande); let x = 0, tour = 0, larg = [];
    scene(bande, (s, e, pres) => {
      if (!pres) return false; const v = borne(e.v, -4, 4); x += e.dt * (.055 + Math.abs(v) * .42) * (v < -.05 ? -1 : 1); tour += e.dt * (.02 + v * .12);
      rangs.forEach((r, i) => { const l = larg[i] || 1, d = ((x * (i ? .8 : 1)) % l + l) % l; r.style.transform = `translateX(${(i ? d - l : -d).toFixed(1)}px)`; });
      bande.style.setProperty('--saute', (borne(v * -4, -14, 14)).toFixed(2) + 'deg'); bande.style.setProperty('--tour', tour.toFixed(1) + 'deg'); return true;
    }, { marge: .05, mesure: () => { larg = rangs.map(r => r.scrollWidth / 4); } });
  }

  /* ---------- ce que vous gardez : le contrat se redresse ---------- */
  const contrat = $('.mz-contrat');
  if (contrat && anime) { const cible = contrat.parentElement; let h = 0; scene(cible, (s, e) => { contrat.style.setProperty('--r', (1 - lisse(entre(e.y + e.H, h, h + e.H * .7))).toFixed(3)); }, { mesure: s => { h = s.haut + contrat.offsetTop - cible.offsetTop + (cible.offsetParent === contrat.offsetParent ? 0 : cible.offsetTop); } }); }

  /* ---------- les services : sur ordinateur, la page descend et la rangée avance ; sur téléphone, on fait glisser ---------- */
  const serv = $('.mz-serv');
  if (serv) {
    const rang = $('.mz-serv__l', serv), vue = $('.mz-serv__s', serv), barre = $('.mz-serv__b i', serv), boutons = $$('.mz-serv__f button', serv), images = $$('.mz-serv__i img', serv), large = matchMedia('(min-width:861px) and (min-height:600px)');
    let long = 0, debut = 0, carte = 1;
    const epingle = () => anime && large.matches;
    const regle = s => {
      serv.classList.toggle('est-epingle', epingle()); rang.style.transform = ''; long = Math.max(0, rang.scrollWidth - innerWidth); const c = $$('.mz-serv__c', serv); carte = c[1].offsetLeft - c[0].offsetLeft;
      if (epingle()) serv.style.setProperty('--long', Math.round(vue.offsetHeight + long * 1.08) + 'px'); const r = serv.getBoundingClientRect(); s.haut = debut = r.top + scrollY; s.h = r.height;
    };
    const etat = v => { barre.style.setProperty('--v', (.12 + .88 * v).toFixed(3)); boutons[0].style.opacity = v < .01 ? .35 : 1; boutons[1].style.opacity = v > .99 ? .35 : 1; };
    const penche = () => images.forEach(im => { const r = im.parentNode.getBoundingClientRect(); im.style.transform = `translateX(${(borne((r.left + r.width / 2) / innerWidth - .5, -1, 1) * -9).toFixed(2)}%)`; });
    scene(serv, (s, e, pres) => { if (!epingle()) return false; const v = entre(e.y, debut, debut + s.h - vue.offsetHeight); rang.style.transform = `translateX(${(-long * v).toFixed(1)}px)`; etat(v); if (pres) penche(); return false; }, { mesure: regle });
    let f = 0; rang.addEventListener('scroll', () => { if (!f) f = requestAnimationFrame(() => { f = 0; if (epingle()) { rang.scrollLeft = 0; return; } etat(long ? rang.scrollLeft / long : 1); if (anime) penche(); }); }, { passive: true });
    boutons.forEach(b => b.addEventListener('click', () => { const n = +b.dataset.sens, doux = anime ? 'smooth' : 'auto'; if (epingle()) scrollBy({ top: n * carte * 1.08, behavior: doux }); else rang.scrollBy({ left: n * carte, behavior: doux }); }));
    vue.addEventListener('focusin', ev => { const c = ev.target.closest('.mz-serv__c'); if (!c || !epingle()) return; vue.scrollLeft = 0; const but = borne((c.offsetLeft - innerWidth * .3) / long); const r = c.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth) scrollTo({ top: debut + but * (serv.offsetHeight - vue.offsetHeight) }); });
    etat(0); large.addEventListener('change', () => window.MZ.mesure());
  }

  /* ---------- 15 % : cent cercles se posent, quinze se dorent ---------- */
  const cent = $('.mz-cent');
  if (cent && anime) { $$('i', cent).forEach((c, i) => c.style.setProperty('--k', Math.floor(i / 5) * 2 + i % 5)); vu(cent, () => { cent.classList.add('est-vu'); setTimeout(() => cent.classList.add('est-dore'), 1050); }, .4); }
  $$('.mz-forfait li b').forEach(b => window.MZ.compte(b, 1200));

  /* ---- calculateur : tout reste dans le navigateur ---- */
  $$('[data-mz-calc]').forEach(f => {
    const n = v => new Intl.NumberFormat(EN ? 'en-GB' : 'fr-FR').format(v).replace(/\s/g, '\u00a0');
    const eur = v => { const a = n(Math.abs(v)); return (v < 0 ? '−' : '') + (EN ? '€' + a : a + '\u00a0€'); };
    const prix = $('[name=prix]', f), nuits = $('[name=nuits]', f), sejours = $('[name=sejours]', f);
    const met = (k, v) => { const e = $(`[data-k=${k}]`, f); if (e && e.textContent !== v) e.textContent = v; };
    const cours = {}, roule = (k, v, ecrit) => { // le nombre glisse jusqu'à sa nouvelle valeur ; la valeur juste est écrite à la fin
      const e = $(`[data-k=${k}]`, f), c = cours[k]; if (!c || !anime || !pret) { cours[k] = { v, but: v }; met(k, ecrit(v)); return; } if (c.but === v) return; const de = c.v, t0 = performance.now(); c.but = v; const jeton = (c.n = (c.n || 0) + 1);
      const pas = t => { if (c.n !== jeton) return; const x = borne((t - t0) / 420), y = x < 1 ? Math.round(de + (v - de) * (1 - (1 - x) ** 3)) : v; c.v = y; e.textContent = ecrit(y); if (x < 1) requestAnimationFrame(pas); }; requestAnimationFrame(pas);
    };
    const parts = $$('.mz-barre i', f); let pret = false;
    const calcule = () => {
      if (+sejours.value > +nuits.value) sejours.value = nuits.value; // un séjour dure au moins une nuit
      const total = prix.value * nuits.value, com = Math.round(total * .15), men = $('[name=type]:checked', f).value * sejours.value;
      const voyageur = $('[name=menage]:checked', f).value === 'voyageurs';
      [prix, nuits, sejours].forEach(e => e.style.setProperty('--p', ((e.value - e.min) / (e.max - e.min) * 100).toFixed(1) + '%'));
      met('prix', eur(+prix.value)); met('nuits', nuits.value); met('sejours', sejours.value);
      roule('loyers', total, eur); roule('com', com, v => '−\u00a0' + eur(v)); roule('men', men, v => (voyageur ? '' : '−\u00a0') + eur(v)); if (pret) met('men', (voyageur ? '' : '−\u00a0') + eur(cours.men.v));
      met('mentexte', voyageur ? f.dataset.voyageurs : f.dataset.moi); roule('reste', total - com - (voyageur ? 0 : men), eur);
      [Math.max(0, total - com - (voyageur ? 0 : men)), com, voyageur ? 0 : Math.min(men, total - com)].forEach((v, i) => { parts[i].style.setProperty('--v', total ? v : i ? 0 : 1); parts[i].style.display = v || !i ? '' : 'none'; });
    };
    f.addEventListener('input', calcule); f.addEventListener('change', calcule); f.addEventListener('submit', e => e.preventDefault()); calcule(); pret = true;
  });


  /* ---------- la vraie maison : la photo s'ouvre jusqu'aux bords, puis les pièces défilent ---------- */
  const g = $('.mz-vraie__g');
  if (g && anime) {
    const fig = $('.mz-vraie__f', g), im = $('img', fig), txt = $('.mz-vraie__t', g), vue = $('.mz-vraie__s', g), rangee = $('.mz-vraie__r'), ligne = $('.mz-vraie__l'), large = matchMedia('(min-width:861px)');
    scene(g, (s, e) => {
      const p = entre(e.y, s.haut - e.H * .55, s.haut + (s.h - vue.offsetHeight) * .62), o = lisse(p), t = lisse(entre(p, .74, 1)), petit = 1 - o;
      fig.style.clipPath = `inset(${(petit * 5).toFixed(2)}% ${(petit * (large.matches ? 26 : 8)).toFixed(2)}% ${(petit * (large.matches ? 27 : 38)).toFixed(2)}% round ${(petit * 28).toFixed(1)}px)`; im.style.transform = `scale(${(1.28 - .24 * o).toFixed(4)})`; fig.style.setProperty('--t', t.toFixed(3)); txt.style.opacity = t.toFixed(3); txt.style.transform = `translateY(${((1 - t) * 60).toFixed(1)}px)`;
    });
    scene(rangee, (s, e) => { if (!large.matches) { ligne.style.transform = ''; return; } const d = Math.max(0, ligne.scrollWidth - e.L); ligne.style.transform = `translateX(${(-d * entre(e.y + e.H, s.haut + s.h * .35, s.haut + e.H * .92 + s.h * .2)).toFixed(1)}px)`; });
  }

  /* ---------- les avis : chaque carte recouvre la précédente, qui recule ---------- */
  const cartes = $$('.mz-avis__c');
  if (cartes.length && anime) scene($('.mz-avis'), () => { const h = cartes.map(c => c.getBoundingClientRect()); cartes.forEach((c, i) => { let r = 0; for (let k = i + 1; k < cartes.length; k++) r += entre(h[k].top, h[i].bottom, h[i].top + 20); $('figure', c).style.transform = `scale(${(1 - r * .035).toFixed(4)})`; }); });

  /* ---------- quatre étapes : le fil doré se trace, chaque image s'anime en arrivant ---------- */
  const etapes = $('.mz-etapes__l');
  if (etapes && anime) scene(etapes, (s, e) => { etapes.style.setProperty('--v', entre(e.y + e.H * .62, s.haut, s.haut + s.h).toFixed(4)); });
  $$('.mz-etape__v').forEach(v => { if (anime) vu(v, () => v.classList.add('est-vu'), .35); });

  /* ---------- avant / après ---------- */
  $$('.mz-cmp__cadre').forEach(c => {
    const r = $('input', c); let touche = false; const pose = v => c.style.setProperty('--pos', v + '%');
    r.addEventListener('input', () => { touche = true; pose(r.value); }); if (!anime) return;
    vu(c, () => { // une seule fois : le curseur glisse pour montrer qu'il se déplace
      const pts = [[0, 50], [500, 22], [1300, 78], [1900, 50]], doux = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2; let t0 = 0;
      const pas = t => { if (touche) return; if (!t0) t0 = t; const d = t - t0, i = pts.findIndex(p => p[0] > d); if (i === -1) { pose(50); r.value = 50; return; } const [ta, va] = pts[i - 1], [tb, vb] = pts[i], v = va + (vb - va) * doux((d - ta) / (tb - ta)); pose(v.toFixed(1)); r.value = Math.round(v); requestAnimationFrame(pas); };
      setTimeout(() => requestAnimationFrame(pas), 400);
    }, .5);
  });

  /* ---------- 24 Heures : une photo de nuit en pose longue, qui bouge : phares blancs, feux rouges, grande roue au loin ---------- */
  const nuit = $('.mz-h24 canvas');
  if (nuit) {
    const x = nuit.getContext('2d'), sec = nuit.parentElement, fond = document.createElement('canvas'), fx = fond.getContext('2d'); let L = 0, H = 0, r = 1, t = 0, U = 1, tel = false; const autos = [], flous = [];
    let graine = 7; const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647, hasard = (a, b) => a + alea() * (b - a);
    // la piste vue du bord : p = 0 au fond, p = 1 devant nous ; voie = place sur la largeur (-1 à 1)
    const piste = (p, voie) => { const z = 1 / (1 + 11 * (1 - p)), k = (z - 1 / 12) / (11 / 12), virage = Math.sin(borne(p) * 2.5) * (1 - k); const cx = tel ? L * (.72 - .42 * virage + .30 * k) : L * (.77 - .28 * virage + .17 * k), cy = H * (tel ? .60 : .47) + H * (tel ? .42 : .56) * k; return [cx + voie * U * (.018 + k * .62), cy - Math.abs(voie) * k * H * .012, .05 + k]; };
    const lueur = (c, a, b, R, coul, force) => { const g = c.createRadialGradient(a, b, 0, a, b, R); g.addColorStop(0, `rgba(${coul},${force})`); g.addColorStop(.18, `rgba(${coul},${force * .38})`); g.addColorStop(.5, `rgba(${coul},${force * .08})`); g.addColorStop(1, `rgba(${coul},0)`); c.fillStyle = g; c.fillRect(a - R, b - R, R * 2, R * 2); };
    const neuve = (p, i) => { const rouge = i % 5 > 2; return { p, rouge, voie: rouge ? hasard(.18, .78) : hasard(-.8, -.16), v: hasard(.00017, .0003), l: hasard(.16, .34), e: hasard(.014, .02), coul: rouge ? '255,52,34' : i % 3 ? '236,243,255' : '255,221,150' }; };
    const decor = () => { // ce qui ne bouge pas est peint une seule fois
      graine = 7; flous.length = 0; const horizon = H * (tel ? .60 : .47); fond.width = L * r; fond.height = H * r; fx.setTransform(r, 0, 0, r, 0, 0);
      const ciel = fx.createLinearGradient(0, 0, 0, horizon); ciel.addColorStop(0, '#070b15'); ciel.addColorStop(.62, '#101a30'); ciel.addColorStop(1, '#3a2c3a'); fx.fillStyle = ciel; fx.fillRect(0, 0, L, horizon + 2);
      const sol = fx.createLinearGradient(0, horizon, 0, H); sol.addColorStop(0, '#0a0d14'); sol.addColorStop(1, '#05070c'); fx.fillStyle = sol; fx.fillRect(0, horizon, L, H - horizon);
      fx.fillStyle = '#06090f'; fx.beginPath(); fx.moveTo(0, horizon + 3); for (let i = 0; i <= 90; i++) fx.lineTo(L * i / 90, horizon - H * (.014 + .030 * alea() * (.5 + .5 * Math.sin(i * .23)) + .012 * Math.sin(i * .11 + 2))); fx.lineTo(L, horizon + 3); fx.fill();
      const bord = v => { for (let i = 0; i <= 60; i++) { const [a, b] = piste(i / 60 * 1.04, v); i ? fx.lineTo(a, b) : fx.moveTo(a, b); } };
      fx.fillStyle = '#10151f'; fx.beginPath(); bord(-1); for (let i = 60; i >= 0; i--) { const [a, b] = piste(i / 60 * 1.04, 1); fx.lineTo(a, b); } fx.fill();
      fx.lineCap = 'butt'; [-1, 1].forEach(v => { for (let i = 0; i < 80; i++) { const p = 1 - (1 - i / 80) ** 1.7, q = 1 - (1 - (i + 1) / 80) ** 1.7, a = piste(p * 1.04, v), b = piste(q * 1.04, v); fx.strokeStyle = i % 2 ? `rgba(150,38,34,${.12 + .5 * p})` : `rgba(205,208,214,${.10 + .42 * p})`; fx.lineWidth = Math.max(.6, a[2] * U * .022); fx.beginPath(); fx.moveTo(a[0], a[1]); fx.lineTo(b[0], b[1]); fx.stroke(); } });
      for (let i = 0; i < (tel ? 22 : 46); i++) flous.push({ a: L * hasard(tel ? .02 : .38, 1.02), b: horizon - H * hasard(.004, .052), R: hasard(5, tel ? 13 : 20), o: hasard(.10, .34), c: ['255,205,120', '255,232,190', '255,120,84', '150,190,255'][Math.floor(alea() * 3.6)], f: hasard(0, 6.3) });
      autos.length = 0; for (let i = 0; i < (tel ? 11 : 17); i++) autos.push(neuve(i / (tel ? 11 : 17) * 1.3, i));
    };
    const taille = () => { r = Math.min(devicePixelRatio || 1, 1.75); L = sec.offsetWidth; H = sec.offsetHeight; tel = L < 700; U = Math.max(L, 620); nuit.width = L * r; nuit.height = H * r; decor(); };
    const peint = dt => {
      t += dt; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.drawImage(fond, 0, 0); x.setTransform(r, 0, 0, r, 0, 0); x.globalCompositeOperation = 'lighter';
      flous.forEach(f => { x.beginPath(); x.arc(f.a, f.b, f.R, 0, 6.3); x.fillStyle = `rgba(${f.c},${(f.o * (.8 + .2 * Math.sin(t * .0011 + f.f))).toFixed(3)})`; x.fill(); });
      // la grande roue
      const R = Math.min(H * .17, L * .19), rx = L * (tel ? .74 : .88), ry = H * (tel ? .60 : .47) - R * 1.02, ang = t * .00007; x.lineWidth = 1; x.strokeStyle = 'rgba(255,214,140,.16)'; x.beginPath(); x.arc(rx, ry, R, 0, 6.3); x.moveTo(rx + R * .9, ry); x.arc(rx, ry, R * .9, 0, 6.3); for (let i = 0; i < 12; i++) { const a = ang + i * Math.PI / 6; x.moveTo(rx, ry); x.lineTo(rx + Math.cos(a) * R, ry + Math.sin(a) * R); } x.moveTo(rx - R * .42, ry + R * 1.06); x.lineTo(rx, ry); x.lineTo(rx + R * .42, ry + R * 1.06); x.stroke();
      for (let i = 0; i < 48; i++) { const a = ang + i * Math.PI / 24, c = i % 4 ? '255,214,140' : '255,246,226', s = i % 4 ? 1.5 : 2.6; x.fillStyle = `rgba(${c},${(.55 + .4 * Math.sin(t * .0022 - i * .52)).toFixed(3)})`; x.beginPath(); x.arc(rx + Math.cos(a) * R, ry + Math.sin(a) * R, s, 0, 6.3); x.fill(); }
      // les voitures : chacune laisse une longue traînée de lumière
      autos.forEach((a, i) => {
        a.p += a.v * dt; if (a.p > 1 + a.l + .12) autos[i] = a = neuve(-.02, i + Math.floor(alea() * 5)); const pos = p => a.rouge ? 1.02 - p : p, n = tel ? 18 : 26;
        [-1, 1].forEach(k => {
          let A = null; for (let j = 0; j <= n; j++) { const p = a.p - a.l * j / n; if (p < 0 || p > 1.05) { A = null; continue; } const [bx, by, z] = piste(pos(p), a.voie), B = [bx + k * a.e * U * z, by, z]; if (A) { const f = (1 - j / n) ** 1.5; x.lineCap = 'butt'; x.strokeStyle = `rgba(${a.coul},${(f * .16).toFixed(3)})`; x.lineWidth = Math.max(1.4, z * U * .026); x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(B[0], B[1]); x.stroke(); x.strokeStyle = `rgba(${a.coul},${(f * .85).toFixed(3)})`; x.lineWidth = Math.max(.7, z * U * .0062); x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(B[0], B[1]); x.stroke(); } A = B; }
          if (a.p > 0 && a.p < 1.05) { const [bx, by, z] = piste(pos(a.p), a.voie), px = bx + k * a.e * U * z; lueur(x, px, by, Math.max(5, z * U * (a.rouge ? .075 : .13)), a.coul, .95); if (k > 0) { x.save(); x.translate(bx, by + z * U * .03); x.scale(1, .28); lueur(x, 0, 0, Math.max(6, z * U * .2), a.coul, a.rouge ? .16 : .26); x.restore(); } }
        });
      });
    };
    scene(sec, (s, e, pres) => { if (!L) taille(); if (pres) peint(anime ? e.dt : 0); return pres && anime; }, { marge: .02, mesure: () => { if (sec.offsetWidth !== L || Math.abs(sec.offsetHeight - H) > 2) taille(); } });
    if (!anime) { taille(); peint(0); }
  }
})();
