/* Le Mans Conciergerie : ce qui sert à toutes les pages (menu, moteur d'animation, apparitions, formulaire, pied de page).
   Sans JavaScript, tout le contenu reste lisible. Avec « réduire les animations », rien ne bouge (la classe mz-anime n'est pas posée). */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement, corps = document.body, anime = html.classList.contains('mz-anime'), accueil = corps.classList.contains('mz-home');
  const EN = /^en/i.test(html.lang), borne = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lisse = x => { x = borne(x); return x * x * (3 - 2 * x); }, entre = (x, a, b) => borne((x - a) / (b - a));
  const souris = matchMedia('(hover:hover) and (pointer:fine)');

  /* ---- moteur : une seule boucle, qui ne tourne que si quelque chose bouge près de l'écran ---- */
  const E = { y: scrollY, v: 0, H: innerHeight, L: innerWidth, dt: 16, bas: 1 }, scenes = []; let marche = false, avant = 0, dernierY = scrollY;
  const place = s => { const r = s.el.getBoundingClientRect(); s.haut = r.top + scrollY; s.h = r.height; s.gauche = r.left; s.l = r.width; };
  const mesure = () => { E.H = innerHeight; E.L = innerWidth; E.bas = Math.max(1, html.scrollHeight - E.H); scenes.forEach(s => { place(s); if (s.mesure) s.mesure(s); }); reveille(); };
  const tour = t => {
    E.dt = borne(t - avant, 1, 50); avant = t; E.y = scrollY;
    E.v += ((E.y - dernierY) / E.dt - E.v) * Math.min(1, E.dt / 90); dernierY = E.y;
    let encore = Math.abs(E.v) > .004;
    for (const s of scenes) {
      const pres = s.haut < E.y + E.H * (1 + s.marge) && s.haut + s.h > E.y - E.H * s.marge;
      if (pres || s.etait) { if (s.fait(s, E, pres)) encore = true; s.etait = pres; }
    }
    if (encore) requestAnimationFrame(tour); else marche = false;
  };
  const reveille = () => { if (!marche) { marche = true; avant = performance.now() - 16; requestAnimationFrame(tour); } };
  /** scene(élément, fonction appelée à chaque image quand l'élément est proche de l'écran ; elle renvoie vrai si elle doit continuer sans défilement) */
  const scene = (el, fait, o = {}) => { const s = { el, fait, marge: .25, etait: true, ...o }; scenes.push(s); place(s); if (s.mesure) s.mesure(s); reveille(); return s; };
  addEventListener('scroll', reveille, { passive: true }); addEventListener('resize', mesure, { passive: true }); addEventListener('load', mesure);
  if ('ResizeObserver' in window) { let h = 0; new ResizeObserver(() => { const n = corps.offsetHeight; if (n !== h) { h = n; mesure(); } }).observe(corps); }
  /** vu(élément, fonction appelée une fois quand il entre à l'écran) */
  const vu = (el, f, seuil = .2) => {
    if (!('IntersectionObserver' in window)) return f(el);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); f(el); } }), { threshold: seuil, rootMargin: '0px 0px -6% 0px' }); io.observe(el);
  };
  window.MZ = { $, $$, E, anime, EN, borne, lisse, entre, scene, vu, mesure, reveille, souris };

  /* ---- en-tête et menu du téléphone ---- */
  const nav = $('.mz-nav'), burger = $('.mz-burger'), menu = $('.mz-menu');
  if (nav && burger && menu) {
    const ouvre = oui => {
      nav.classList.toggle('est-ouvert', oui); html.classList.toggle('mz-fige', oui);
      burger.setAttribute('aria-expanded', String(oui)); burger.setAttribute('aria-label', oui ? burger.dataset.ferme : burger.dataset.ouvre);
      $$('main, footer, .mz-qc').forEach(e => { e.inert = oui; });
    };
    burger.addEventListener('click', () => ouvre(!nav.classList.contains('est-ouvert')));
    menu.addEventListener('click', e => { if (e.target.closest('a')) ouvre(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('est-ouvert')) { ouvre(false); burger.focus(); } });
    matchMedia('(min-width:981px)').addEventListener('change', e => { if (e.matches) ouvre(false); });
  }

  /* ---- la barre s'efface quand on descend, revient quand on remonte ; l'appel rapide laisse la place au film et au formulaire ---- */
  const prog = $('.mz-prog'), qc = $('.mz-qc'), contact = $('.mz-contact'), prix = accueil && $('#gardez'), debut = $('.mz-ouvre, .mz-bonjour, .mz-merci'); let yNav = scrollY;
  const suit = () => {
    const y = Math.max(0, scrollY), h = innerHeight;
    if (nav && Math.abs(y - yNav) > 8) { nav.classList.toggle('est-parti', anime && y > yNav && y > 160); yNav = y; }
    if (prog) prog.style.transform = `scaleX(${borne(y / E.bas).toFixed(4)})`;
    if (qc) { const r = contact && contact.getBoundingClientRect(); qc.classList.toggle('est-cache', !!((debut && y < h * .4) || (prix && prix.getBoundingClientRect().top > h * .7) || (r && r.top < h * .75 && r.bottom > h * .4))); }
  };
  addEventListener('scroll', suit, { passive: true }); addEventListener('resize', suit, { passive: true }); addEventListener('load', suit); suit();

  /* ---- offre de lancement (retirée de la page après sa date) et année ---- */
  const fin = corps.dataset.offreFin; if (fin && new Date() > new Date(fin + 'T23:59:59')) $$('[data-offre-lancement]').forEach(b => b.remove());
  $$('[data-year]').forEach(e => { e.textContent = new Date().getFullYear(); });

  /* ---- titres : les mots montent l'un après l'autre ---- */
  const coupe = el => {
    let i = 0;
    const passe = n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/([ \t\n\r]+)/).forEach(x => {
          if (!x) return; if (!x.trim()) { f.append(' '); return; }
          const a = document.createElement('span'), b = document.createElement('span'); a.className = 'mz-m'; b.style.setProperty('--i', i++); b.textContent = x; a.append(b); f.append(a);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1 && !n.matches('.mz-m, svg')) [...n.childNodes].forEach(passe);
    };
    [...el.childNodes].forEach(passe); el.classList.add('est-coupe');
  };
  MZ.titre = el => { if (!anime) return; el.dataset.mots = ''; coupe(el); vu(el, e => e.classList.add('est-vu'), .35); };
  if (anime) $$('[data-mots]').forEach(MZ.titre);

  /* ---- apparitions ---- */
  MZ.apparait = el => { el.classList.add('mz-rv'); vu(el, e => e.classList.add('est-vu'), .14); };
  if (anime) $$('.mz-rv').forEach(MZ.apparait);

  /* ---- chiffres qui comptent : le nombre affiché est toujours celui écrit dans la page ---- */
  MZ.compte = (el, duree = 1500) => {
    const txt = el.textContent, m = txt.match(/\d[\d\s\u00a0\u202f.,]*\d|\d/); if (!anime || !m) return;
    const but = +m[0].replace(/[^\d]/g, ''); if (!but) return;
    vu(el, () => {
      const t0 = performance.now(), fmt = new Intl.NumberFormat(EN ? 'en-GB' : 'fr-FR'), large = el.getBoundingClientRect().width, enLigne = getComputedStyle(el).display === 'inline';
      el.style.width = large.toFixed(2) + 'px'; if (enLigne) el.style.display = 'inline-block'; // la place du nombre est réservée : rien ne bouge autour
      const pas = t => { const x = borne((t - t0) / duree), v = Math.round(but * (1 - (1 - x) ** 4)); el.textContent = x < 1 ? txt.replace(m[0], fmt.format(v).replace(/\s/g, '\u00a0')) : txt; if (x < 1) requestAnimationFrame(pas); else { el.style.width = ''; if (enLigne) el.style.display = ''; } };
      requestAnimationFrame(pas);
    }, .5);
  };
  $$('[data-compte]').forEach(e => MZ.compte(e));

  /* ---- le nom, en très grand, monte lettre par lettre au bas de la page ---- */
  const nom = $('.mz-pied__nom');
  if (nom && anime) scene(nom, (s, e) => { nom.style.setProperty('--v', borne((e.y + e.H - s.haut) / (s.h * 1.02)).toFixed(3)); });

  /* ---- souris : la couleur des boutons part de l'endroit où elle entre, une étiquette suit ce qui se fait glisser ---- */
  if (souris.matches) {
    document.addEventListener('pointerover', ev => {
      const b = ev.target.closest && ev.target.closest('.mz-btn'); if (!b || b.contains(ev.relatedTarget)) return;
      const r = b.getBoundingClientRect(); b.style.setProperty('--mx', ev.clientX - r.left + 'px'); b.style.setProperty('--my', ev.clientY - r.top + 'px');
    });
    const zones = $$('[data-curseur]');
    if (zones.length && anime) {
      const bulle = document.createElement('div'); bulle.className = 'mz-suit'; bulle.setAttribute('aria-hidden', 'true'); corps.append(bulle);
      let x = 0, y = 0, bx = 0, by = 0, la = false, f = 0;
      const pas = () => { x += (bx - x) * .2; y += (by - y) * .2; bulle.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; f = la || Math.abs(bx - x) > .5 ? requestAnimationFrame(pas) : 0; };
      zones.forEach(z => {
        z.addEventListener('pointerenter', ev => { la = true; bulle.textContent = z.dataset.curseur; bx = x = ev.clientX; by = y = ev.clientY; bulle.classList.add('est-la'); if (!f) f = requestAnimationFrame(pas); });
        z.addEventListener('pointermove', ev => { bx = ev.clientX; by = ev.clientY; bulle.classList.toggle('est-la', !ev.buttons); });
        z.addEventListener('pointerleave', () => { la = false; bulle.classList.remove('est-la'); });
      });
    }
  }

  /* ---- une phrase qui s'éclaire mot à mot pendant qu'on descend ---- */
  if (anime) $$('.mz-manif').forEach(manif => {
    const mots = manif.textContent.split(/[ \n]+/).filter(Boolean); manif.textContent = ''; const el = mots.map(m => { const s = document.createElement('span'); s.textContent = m; s.className = 'est-gris'; manif.append(s, ' '); return s; });
    scene(manif, (s, e) => { const n = Math.ceil(entre(e.y + e.H * .8, s.haut, s.haut + s.h + e.H * .16) * el.length); el.forEach((m, i) => m.classList.toggle('est-gris', i >= n)); });
  });

  /* ---- les cartes s'inclinent sous la souris ---- */
  if (souris.matches && anime) $$('[data-incline]').forEach(c => {
    const force = +c.dataset.incline || 9;
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; c.style.setProperty('--ix', x * 100 + '%'); c.style.setProperty('--iy', y * 100 + '%'); c.style.transform = `rotateY(${((x - .5) * force).toFixed(2)}deg) rotateX(${((.5 - y) * force).toFixed(2)}deg) translateZ(10px)`; });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });

  /* ---- communes : la carte et la liste se répondent ---- */
  const carteS = $('.mz-carte');
  if (carteS) {
    if (anime) vu(carteS, () => carteS.classList.add('est-vu'), .3);
    const tous = $$('.mz-zone [data-c]'), allume = n => tous.forEach(e => e.classList.toggle('est-la', e.dataset.c === n));
    tous.forEach(e => { e.addEventListener('pointerenter', () => allume(e.dataset.c)); e.addEventListener('pointerleave', () => allume('')); e.addEventListener('focus', () => allume(e.dataset.c)); e.addEventListener('blur', () => allume('')); });
  }

  /* ---- contact : la chambre avance doucement derrière le formulaire ---- */
  const con = $('.mz-contact');
  if (con && anime) { const im = $('.mz-contact__ph img', con); scene(con, (s, e) => { im.style.transform = `translateY(${(-10.6 * entre(e.y + e.H, s.haut, s.haut + s.h + e.H)).toFixed(2)}%)`; }); }

  /* ---- formulaire : mêmes règles et mêmes messages que sur les autres pages ---- */
  $$('form.form[data-endpoint]').forEach(form => {
    form.noValidate = true;
    const etat = $('[data-form-status]', form), dit = (t, s) => { etat.textContent = t || ''; if (s) etat.dataset.state = s; else delete etat.dataset.state; };
    const champs = [...form.elements].filter(e => e.matches('input, select, textarea') && !/^(hidden|submit|button|reset|image)$/.test(e.type));
    const erreur = e => {
      let p = e.dataset.err && document.getElementById(e.dataset.err);
      if (!p) { p = document.createElement('p'); p.className = 'field__error'; p.id = e.id + '-err'; p.hidden = true; (e.closest('.field') || e.parentElement).append(p); e.dataset.err = p.id; }
      return p;
    };
    const verifie = e => {
      if (e.name === 'botcheck') return true;
      const bon = e.checkValidity(); if (bon && !e.dataset.err) return true;
      const p = erreur(e); p.hidden = bon;
      if (bon) { e.removeAttribute('aria-invalid'); e.removeAttribute('aria-describedby'); return true; }
      e.setAttribute('aria-invalid', 'true'); e.setAttribute('aria-describedby', p.id); p.textContent = e.dataset.error || e.validationMessage; return false;
    };
    champs.forEach(e => e.addEventListener(e.matches('select, [type=checkbox]') ? 'change' : 'input', () => { if (e.getAttribute('aria-invalid') === 'true') verifie(e); }));
    // provenance de la demande, lue dans l'adresse de la page et le site d'origine, sans cookie
    const q = new URLSearchParams(location.search), utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => q.get(k)).filter(Boolean).join(' / ');
    let ref = ''; try { const r = document.referrer && new URL(document.referrer); if (r && r.host !== location.host) ref = r.host; } catch (e) { /* adresse illisible : on s'en passe */ }
    const prov = document.createElement('input'); prov.type = 'hidden'; prov.name = 'provenance'; prov.value = utm || (ref ? 'site : ' + ref : 'direct ou navigation interne'); form.append(prov);
    let va = () => {};
    if (form.dataset.pas1) {
      const cadre = n => { const f = document.createElement('fieldset'); f.className = 'mz-pas'; f.setAttribute('aria-label', form.dataset['pas' + n]); return f; };
      const un = cadre(1), deux = cadre(2), liste = document.createElement('ol'), suite = document.createElement('div'), retour = document.createElement('button');
      liste.className = 'mz-pas__h'; liste.innerHTML = `<li>${form.dataset.pas1}</li><li>${form.dataset.pas2}</li>`;
      const bloc = nom => form.elements[nom].closest('.field'), tete = [...form.children].filter(e => !/^(hidden)$/.test(e.type || '') && e.name !== 'botcheck');
      suite.className = 'btn-row'; suite.innerHTML = `<button type="button" class="mz-btn mz-btn--plein">${form.dataset.continuer}</button>`;
      un.append(bloc('type_logement'), bloc('quartier'), suite); tete.filter(e => !un.contains(e)).forEach(e => deux.append(e));
      un.querySelectorAll('.field').forEach(e => e.classList.add('field--full'));
      retour.type = 'button'; retour.className = 'mz-btn'; retour.dataset.retour = ''; retour.textContent = form.dataset.retour; $('.btn-row', deux).prepend(retour);
      form.append(liste, un, deux); [un, deux].forEach(p => [...p.children].forEach((e, i) => e.style.setProperty('--i', i)));
      va = (n, foyer = true) => {
        un.hidden = n !== 1; deux.hidden = n !== 2;
        [...liste.children].forEach((l, i) => { l.classList.toggle('est-fait', i < n); if (i + 1 === n) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
        if (foyer) { const e = $('input, select, textarea', n === 1 ? un : deux); if (e) e.focus({ preventScroll: true }); if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ block: 'start' }); }
      };
      $('button', suite).addEventListener('click', () => { const faux = champs.filter(e => un.contains(e)).filter(e => !verifie(e)); if (faux.length) faux[0].focus(); else va(2); });
      retour.addEventListener('click', () => va(1)); va(1, false);
      form.addEventListener('reset', () => va(1, false));
      form.addEventListener('keydown', e => { if (e.key === 'Enter' && !un.hidden && e.target.matches('input, select')) { e.preventDefault(); $('button', suite).click(); } });
      form.mzPas = e => (un.contains(e) ? 1 : 2);
    }
    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      const faux = champs.filter(e => !verifie(e));
      if (faux.length) { dit(form.dataset.fix.replace('{n}', faux.length), 'err'); if (form.mzPas) va(form.mzPas(faux[0]), false); faux[0].focus(); return; }
      dit(''); const bouton = $('[type=submit]', form), attente = setTimeout(() => dit(form.dataset.sending), 300);
      bouton.disabled = true; bouton.setAttribute('aria-busy', 'true');
      try {
        const d = new FormData(form); d.delete('redirect'); // « redirect » ne sert qu'à l'envoi sans script
        const r = await fetch(form.dataset.endpoint, { method: 'POST', body: d, headers: { Accept: 'application/json' } });
        if (!r.ok) throw new Error(String(r.status));
        clearTimeout(attente); form.reset(); dit(form.dataset.sent, 'ok');
        document.dispatchEvent(new CustomEvent('lmc:formulaire-envoye'));
        if (form.dataset.thanks) location.assign(form.dataset.thanks);
      } catch (e) { clearTimeout(attente); dit(form.dataset.failed, 'err'); } finally { bouton.disabled = false; bouton.removeAttribute('aria-busy'); }
    });
  });

  /* ---- mesure d'audience sans cookie : seulement si l'outil est présent dans la page ---- */
  const suivi = (nom, n = 0) => {
    if (window.umami && window.umami.track) return window.umami.track(nom);
    if (n < 20 && $('script[data-website-id]')) setTimeout(() => suivi(nom, n + 1), 250);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; const h = a.getAttribute('href');
    if (h.startsWith('tel:')) suivi('Appeler'); else if (/wa\.me|whatsapp/i.test(h)) suivi('WhatsApp');
  });
  if ($('[data-form-sent]')) suivi('Formulaire envoyé');
})();
