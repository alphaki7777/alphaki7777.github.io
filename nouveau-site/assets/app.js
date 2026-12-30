/* Le Mans Conciergerie : tout tourne dans le navigateur, sans bibliothèque ni suivi. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const euros = n => (n < 0 ? '−' : '') + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0€';

  /* ---------- La journée, de 11 h à 16 h ---------- */
  const scene = $('#scene');
  if (scene) {
    // h : heure, moi / eux : position dans la maison, vue : pièce montrée sur téléphone
    const J = [
      { h: '11 h 00', t: 'Les voyageurs partent', d: 'Je vérifie le logement : clés rendues, aucun dégât, aucun objet oublié.', moi: 985, eux: 1140, vue: 1000 },
      { h: '11 h 15', t: 'Je change le linge', d: 'Draps et serviettes repartent. Les lits sont refaits avec du linge propre.', moi: 128, eux: 1300, vue: 210 },
      { h: '12 h 00', t: 'Je fais le ménage complet', d: 'Cuisine, salle de bain, sols, poussière et poubelles, pièce par pièce.', moi: 590, eux: 1300, vue: 560 },
      { h: '13 h 30', t: 'Je remplace ce qui manque', d: 'Papier toilette, savon, café : les voyageurs trouvent tout ce qui est annoncé.', moi: 806, eux: 1300, vue: 680 },
      { h: '14 h 00', t: 'Je contrôle chaque pièce', d: 'Une liste de 20 points, de la douche aux piles de la télécommande.', moi: 640, eux: 1300, vue: 860 },
      { h: '14 h 30', t: 'Je vous envoie les photos', d: 'Une photo de chaque pièce, sur votre téléphone.', moi: 118, eux: 1300, vue: 210 },
      { h: '16 h 00', t: 'Les suivants arrivent', d: 'Ils prennent les clés dans la boîte à clés et entrent à l’heure qui leur convient.', moi: 1300, eux: 985, vue: 1010 }
    ];
    const moi = $('#moi'), eux = $('#eux'), arrets = $$('.arrets button'), fil = $('.arrets'), lire = $('.lire'), vue = $('.vue'), dit = $('.moment p');
    const dans = (regle, i) => regle.split(',').some(p => { const [a, b = a] = p.split('-').map(Number); return i >= a && i <= b; });
    const objets = $$('[data-on]', scene);
    let i = 0, joue = !calme, visible = true, horloge, pas;
    const cadrer = () => {
      const l = vue.clientWidth, w = scene.getBoundingClientRect().width;
      if (w <= l + 1) { scene.style.transform = ''; return; }
      const x = Math.min(0, Math.max(l - w, l / 2 - J[i].vue * w / 1200));
      scene.style.transform = `translateX(${x}px)`;
    };
    const montrer = n => {
      i = n; const e = J[n];
      objets.forEach(o => o.classList.toggle('on', dans(o.dataset.on, n)));
      scene.classList.toggle('soir', n === 6);
      moi.style.transform = `translate(${e.moi}px,300px)`; eux.style.transform = `translate(${e.eux}px,300px)`;
      moi.style.opacity = n === 6 ? 0 : 1;
      scene.classList.add('bouge'); clearTimeout(pas); pas = setTimeout(() => scene.classList.remove('bouge'), 1500);
      fil.style.setProperty('--p', n);
      arrets.forEach((b, k) => { b.classList.toggle('fait', k < n); k === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
      $('.heure').textContent = e.h; $('strong', dit).textContent = e.t; $('span', dit).textContent = e.d;
      cadrer();
    };
    const suite = () => { clearTimeout(horloge); if (joue && visible) horloge = setTimeout(() => { montrer((i + 1) % J.length); suite(); }, i === 6 ? 5200 : 3800); };
    const etat = () => { lire.setAttribute('aria-label', joue ? 'Mettre en pause' : 'Lire la journée'); $('path', lire).setAttribute('d', joue ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z'); };
    arrets.forEach((b, k) => b.addEventListener('click', () => { joue = false; etat(); dit.setAttribute('aria-live', 'polite'); montrer(k); suite(); }));
    lire.addEventListener('click', () => { joue = !joue; dit.removeAttribute('aria-live'); etat(); if (joue) montrer((i + 1) % J.length); suite(); });
    new IntersectionObserver(e => { visible = e[0].isIntersecting; suite(); }, { threshold: .15 }).observe(vue);
    addEventListener('resize', cadrer);
    // première pose sans mouvement, puis on active les transitions du cadrage
    montrer(0); etat(); requestAnimationFrame(() => requestAnimationFrame(() => { if (!calme) scene.style.transition = 'transform 1.4s cubic-bezier(.45,.05,.4,1)'; }));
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
      poser(false, false);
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
