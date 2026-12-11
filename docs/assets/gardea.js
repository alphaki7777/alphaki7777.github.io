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
  // suivi des conversions : événements envoyés à la couche de données (lus par Google Tag Manager seulement s'il est chargé)
  window.dataLayer = window.dataLayer || [];
  const track = (event, extra = {}) => window.dataLayer.push({ event, page_path: location.pathname, ...extra });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href');
    if (h.startsWith('tel:')) track('clic_telephone'); else if (h.includes('wa.me/')) track('clic_whatsapp'); else if (h.startsWith('mailto:')) track('clic_email');
  });
  // Formulaire : état visible et annonce adaptée (succès poli, erreur prioritaire), sans toucher à l'envoi du kit
  $$('form.form [data-form-status]').forEach(st => {
    const form = st.closest('form');
    new MutationObserver(() => {
      const t = st.textContent.trim();
      const state = !t ? '' : t === form.dataset.sent ? 'ok' : (t === form.dataset.failed || /\d/.test(t) && t === (form.dataset.fix || '').replace('{n}', t.match(/\d+/)[0])) ? 'err' : 'info';
      st.dataset.state = state;
      st.setAttribute('role', state === 'err' ? 'alert' : 'status');
      if (state === 'ok' || state === 'err' && t === form.dataset.failed) { st.tabIndex = -1; st.focus({ preventScroll: false }); }
      if (state === 'ok' && !st.dataset.tracked) { st.dataset.tracked = '1'; track('formulaire_envoye', { form_subject: ($('[name=subject]', form) || {}).value || '' }); }
    }).observe(st, { childList: true, characterData: true, subtree: true });
  });
  // formulaire en 3 étapes : sans JavaScript, tout s'affiche d'un bloc ; avec, une étape à la fois, vérifiée avant la suivante
  $$('form.form[data-steps]').forEach(form => {
    const steps = $$('.fstep', form); if (steps.length < 2) return;
    let i = 0;
    const bar = $('.fsteps__bar span', form);
    const head = document.createElement('p'); head.className = 'fsteps__head'; head.setAttribute('aria-live', 'polite');
    form.insertBefore(head, $('.fsteps__bar', form));
    const errOf = el => {
      let err = (el.getAttribute('aria-describedby') || '').split(/\s+/).map(id => id && document.getElementById(id)).find(e => e && e.classList.contains('field__error'));
      if (!err) {
        err = document.createElement('p'); err.className = 'field__error'; err.hidden = true; err.id = el.id + '-err';
        (el.closest('.field') || el.parentElement).append(err);
        el.setAttribute('aria-describedby', ((el.getAttribute('aria-describedby') || '') + ' ' + err.id).trim());
      }
      return err;
    };
    const check = (el, quiet) => {
      const ok = el.checkValidity(), err = errOf(el);
      el.closest('.field')?.classList.toggle('is-ok', ok && !!el.value && el.type !== 'checkbox');
      if (ok) { el.removeAttribute('aria-invalid'); err.hidden = true; return true; }
      if (quiet) return false;
      el.setAttribute('aria-invalid', 'true'); err.textContent = el.dataset.error || el.validationMessage; err.hidden = false; return false;
    };
    const fieldsOf = st => $$('input:not([type=hidden]), select, textarea', st).filter(el => el.name !== 'botcheck');
    // validation en direct : à la sortie du champ s'il est rempli, puis à chaque frappe une fois signalé
    fieldsOf(form).forEach(el => {
      el.addEventListener('blur', () => { if (el.value) check(el); });
      el.addEventListener(el.matches('select') || el.type === 'checkbox' ? 'change' : 'input', () => check(el, el.getAttribute('aria-invalid') !== 'true'));
    });
    const show = n => {
      i = n;
      steps.forEach((st, k) => { st.hidden = k !== i; });
      head.textContent = (EN ? `Step ${i + 1} of ${steps.length}: ` : `Étape ${i + 1} sur ${steps.length} : `) + steps[i].dataset.title;
      if (bar) bar.style.transform = `scaleX(${(i + 1) / steps.length})`;
    };
    steps.forEach((st, k) => {
      const nav = document.createElement('div'); nav.className = 'btn-row fstep__nav';
      if (k > 0) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn--secondary'; b.textContent = EN ? 'Back' : 'Retour'; b.addEventListener('click', () => { show(k - 1); fieldsOf(steps[k - 1])[0]?.focus(); }); nav.append(b); }
      if (k < steps.length - 1) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn--primary'; b.textContent = EN ? 'Next' : 'Continuer';
        b.addEventListener('click', () => {
          const bad = fieldsOf(st).filter(el => !check(el));
          if (bad.length) { bad[0].focus(); return; }
          show(k + 1); fieldsOf(steps[k + 1])[0]?.focus();
        });
        nav.append(b); st.append(nav);
      } else { const row = $('.btn-row', st); row ? row.prepend(...nav.childNodes) : st.append(nav); }
    });
    // à l'envoi : si un champ d'une étape précédente pose problème, on y retourne
    form.addEventListener('submit', () => { const k = steps.findIndex(st => fieldsOf(st).some(el => !el.checkValidity())); if (k > -1 && k !== i) show(k); }, true);
    form.classList.add('is-stepped'); show(0);
    // confirmation : le formulaire laisse place au message de remerciement
    const st = $('[data-form-status]', form);
    if (st) new MutationObserver(() => { if (st.textContent.trim() === form.dataset.sent) { form.classList.add('is-sent'); steps.forEach(s => s.hidden = true); head.hidden = true; } }).observe(st, { childList: true, characterData: true, subtree: true });
  });
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
  // carte Google Maps de la page Contact : chargée seulement au clic (aucun cookie Google avant)
  $$('[data-map-load]').forEach(b => b.addEventListener('click', () => {
    const box = b.closest('[data-map-src]'), f = document.createElement('iframe');
    f.className = 'map'; f.src = box.dataset.mapSrc; f.title = box.dataset.mapTitle; f.loading = 'lazy';
    box.replaceWith(f);
  }));
  // simulateur de revenus (accueil) : fourchette indicative calculée dans le navigateur, hypothèses dans data-sim (outils/config.py)
  $$('form[data-sim]').forEach(f => {
    const cfg = JSON.parse(f.dataset.sim), out = k => $(`[data-o=${k}]`, f), c = $('[name=couchages]', f);
    const r10 = n => Math.round(n / 10) * 10, range = (a, b) => fmt(r10(a)).replace(/\s*€\s*/, '') + ' – ' + fmt(r10(b));
    const draw = () => {
      const [lo, hi, cmin, cmax] = cfg.types[$('[name=type]', f).value];
      const n = Math.min(12, Math.max(1, Math.round(+c.value || 1)));
      const pos = Math.min(1, Math.max(0, (n - cmin) / ((cmax - cmin) || 1)));
      const prix = lo + (hi - lo) * pos, [n0, n1] = cfg.nuits;
      out('prix').textContent = fmt(Math.round(prix / 5) * 5) + (EN ? ' / night' : ' / nuit');
      out('brut').textContent = range(prix * n0, prix * n1);
      out('com').textContent = range(prix * n0 * cfg.com, prix * n1 * cfg.com);
      out('net').textContent = range(prix * n0 * (1 - cfg.com), prix * n1 * (1 - cfg.com));
    };
    $$('[data-step]', f).forEach(b => b.addEventListener('click', () => { c.value = Math.min(12, Math.max(1, (+c.value || 1) + +b.dataset.step)); draw(); }));
    f.addEventListener('input', draw); f.addEventListener('change', draw); f.addEventListener('submit', e => e.preventDefault()); draw();
    // « Recevoir mon estimation détaillée » : reporte le quartier et le type dans le formulaire de contact
    $('[data-sim-go]', f)?.addEventListener('click', () => {
      const form = $('#contact form'); if (!form) return;
      const set = (sel, v) => { const el = $(sel, form); if (el && [...el.options].some(o => o.value === v)) el.value = v; };
      set('[name=quartier]', $('[name=quartier]', f).value); set('[name=type_logement]', $('[name=type]', f).value);
      const msg = $('[name=message]', form);
      if (msg && !msg.value) msg.value = (EN ? 'Estimator: ' : 'Simulateur : ') + $('[name=type]', f).value + ', ' + c.value + (EN ? ' beds, ' : ' couchages, ') + out('brut').textContent + (EN ? ' a month.' : ' par mois.');
      track('simulateur_estimation');
    });
  });
  // apparition douce au défilement (fondu + léger glissement), jamais sous prefers-reduced-motion ni sans JavaScript
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('[data-reveal]').forEach(el => { if (el.getBoundingClientRect().top > innerHeight * 0.9) { el.classList.add('rv'); io.observe(el); } });
  }
  // en-tête : ombre légère dès qu'on a quitté le haut de la page
  const bar = $('.nav');
  if (bar) { const on = () => bar.classList.toggle('is-scrolled', scrollY > 8); on(); addEventListener('scroll', on, { passive: true }); }
  // barre de progression de lecture (articles du blog)
  const art = $('article.prose, main article');
  if (art && /\/blog\//.test(location.pathname)) {
    const p = document.createElement('div'); p.className = 'read-progress'; p.setAttribute('aria-hidden', 'true'); document.body.append(p);
    const upd = () => { const r = art.getBoundingClientRect(), h = r.height - innerHeight; p.style.transform = `scaleX(${Math.min(1, Math.max(0, h > 0 ? -r.top / h : 1))})`; };
    upd(); addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd);
  }
  // bandeau de consentement : seulement si Google Tag Manager est configuré (config.GTM_ID), choix gardé 6 mois
  if (typeof window.lmcLoadGTM === 'function') {
    const KEY = 'lmc-consent', SIX_MOIS = 15552000000;
    let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    const save = v => { try { localStorage.setItem(KEY, JSON.stringify({ v, t: Date.now() })); } catch (e) {} };
    const T = EN ? { p: 'We use audience-measurement and advertising cookies (Google) only with your consent.', ok: 'Accept', no: 'Refuse', more: 'Privacy', manage: 'Manage cookies' }
                 : { p: 'Nous utilisons des cookies de mesure d’audience et de publicité (Google) seulement avec votre accord.', ok: 'Accepter', no: 'Refuser', more: 'Confidentialité', manage: 'Gérer les cookies' };
    const privacy = ($('a[href*="confidentialite"], a[href*="privacy"]') || {}).href || '#';
    const show = () => {
      if ($('.consent')) return;
      const box = document.createElement('div');
      box.className = 'consent'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', T.manage);
      box.innerHTML = `<p>${T.p} <a class="link" href="${privacy}">${T.more}</a></p><div class="btn-row"><button class="btn btn--secondary" type="button" data-c="no">${T.no}</button><button class="btn btn--secondary" type="button" data-c="ok">${T.ok}</button></div>`;
      box.addEventListener('click', e => {
        const b = e.target.closest('[data-c]'); if (!b) return;
        save(b.dataset.c); box.remove();
        if (b.dataset.c === 'ok') window.lmcLoadGTM(); else if (window.lmcGTM) location.reload();
      });
      document.body.append(box);
    };
    if (!saved || Date.now() - saved.t > SIX_MOIS) show();
    const legal = $('.footer__legal');
    if (legal) { const m = document.createElement('button'); m.type = 'button'; m.className = 'link consent__open'; m.textContent = T.manage; m.addEventListener('click', show); legal.append(m); }
  }
})();
