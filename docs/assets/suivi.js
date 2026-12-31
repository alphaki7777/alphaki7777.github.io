/* Le Mans Conciergerie : consentement aux cookies et suivi Google (Tag Manager, Analytics 4), avec Consent Mode v2.

   POUR ACTIVER LE SUIVI : voir A_COMPLETER.md.
   Tant que c'est l'exemple, rien n'est chargé et le bandeau ne s'affiche pas.
   - Analytics (GA4) est chargé ici, après accord pour la mesure. Ne créez pas de balise GA4 dans Tag Manager : les visites seraient comptées deux fois.
   - Tag Manager sert à la publicité (Google Ads). Il est chargé après accord pour la publicité. */
(() => {
  const GTM = 'GTM-5CCCSJSW';
  const GA4 = 'G-50HTBL110H';

  const vrai = (id, forme) => forme.test(id) && !/^G(TM)?-X+$/.test(id);
  const gtm = vrai(GTM, /^GTM-[A-Z0-9]{5,}$/), ga4 = vrai(GA4, /^G-[A-Z0-9]{6,}$/);
  if (!ga4) return;

  const EN = /^en/i.test(document.documentElement.lang), L = (fr, en) => EN ? en : fr;
  const CLE = 'lmc-cookies', ENVOI = 'lmc-formulaire', DUREE = 182 * 864e5, VIE = 390 * 86400; // choix gardé 6 mois, cookies de Google 13 mois au plus
  const lire = () => {
    try { const c = JSON.parse(localStorage.getItem(CLE)); return c && Date.now() - c.date < DUREE ? c : null; } catch (e) { return null; }
  };
  let choix = lire(), chargeGa = false, chargeGtm = false;

  /* ---------- Consent Mode v2 : tout est refusé par défaut ---------- */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  const etat = c => ({
    analytics_storage: c && c.mesure ? 'granted' : 'denied',
    ad_storage: c && c.pub ? 'granted' : 'denied',
    ad_user_data: c && c.pub ? 'granted' : 'denied',
    ad_personalization: c && c.pub ? 'granted' : 'denied'
  });
  gtag('consent', 'default', etat(null));
  gtag('set', { cookie_expires: VIE }); // avant 'js', sinon Google garde sa propre durée

  const autorise = () => !!choix && (choix.mesure || choix.pub);
  function script(src) { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); }
  function charger() {
    if (!autorise()) return;
    gtag('consent', 'update', etat(choix));
    if (gtm && choix.pub && !chargeGtm) {
      chargeGtm = true;
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      script('https://www.googletagmanager.com/gtm.js?id=' + GTM);
    }
    if (choix.mesure && !chargeGa) {
      chargeGa = true;
      script('https://www.googletagmanager.com/gtag/js?id=' + GA4);
      gtag('js', new Date());
      gtag('config', GA4, { cookie_expires: VIE, allow_google_signals: false });
    }
  }

  /* ---------- Événements : envoyés seulement après accord, sans donnée personnelle ---------- */
  function evenement(nom, details = {}) {
    if (chargeGa) gtag('event', nom, { ...details, send_to: GA4 });
    if (chargeGtm) window.dataLayer.push({ event: 'lmc_' + nom, ...details }); // nom à part, pour ne pas compter deux fois
  }
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const h = a.getAttribute('href'), page = location.pathname;
    if (h.startsWith('tel:')) evenement('click_phone', { page });
    else if (h.startsWith('mailto:')) evenement('click_email', { page });
    else if (/wa\.me|whatsapp/i.test(h)) evenement('click_whatsapp', { page });
    else if (/audit/i.test(a.textContent) && /#contact$|contact\.html/.test(h)) evenement('click_audit', { page });
  });
  // calculateur : son usage est compté, jamais les montants saisis
  document.querySelectorAll('[data-calc], [data-mz-calc]').forEach(f => {
    let debut = false, fini = false, attente;
    f.addEventListener('input', () => {
      if (!debut) { debut = true; evenement('calculator_start'); }
      clearTimeout(attente);
      attente = setTimeout(() => { if (!fini) { fini = true; evenement('calculator_result'); } }, 1500);
    });
  });
  // formulaire : signalé par assets/kit/system.js quand l'envoi a réussi, compté sur la page de remerciement
  document.addEventListener('lmc:formulaire-envoye', () => { if (chargeGa || chargeGtm) try { sessionStorage.setItem(ENVOI, '1'); } catch (e) {} });
  function formulaireRecu() {
    if (!document.querySelector('[data-form-sent]')) return;
    try { if (sessionStorage.getItem(ENVOI)) { sessionStorage.removeItem(ENVOI); evenement('generate_lead', { form_name: 'audit' }); } } catch (e) {}
  }

  /* ---------- Bandeau ---------- */
  const css = `.cookies{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:1000;box-sizing:border-box;width:min(440px,calc(100vw - 32px));padding:20px;background:#fff;color:#1b2a44;border:1px solid #d9d6cc;border-radius:12px;box-shadow:0 16px 40px -16px rgba(27,42,68,.45);font-size:15px;line-height:1.5}
.cookies p{margin:0 0 14px;max-width:none;color:inherit;font-size:inherit}.cookies .cookies__t{font-weight:600}.cookies a{color:inherit;text-decoration:underline}
.cookies label{display:flex;gap:10px;align-items:flex-start;margin:0 0 12px;font-size:inherit;color:inherit}.cookies input{width:20px;height:20px;margin:1px 0 0;flex:none;accent-color:#1b2a44}
.cookies__b{display:flex;gap:10px}.cookies button{font:inherit;font-weight:500;cursor:pointer;min-height:44px;border-radius:8px}
.cookies__b button{flex:1;padding:10px 14px;border:1px solid #1b2a44;background:#1b2a44;color:#fff}.cookies__c{display:block;width:100%;margin-top:6px;border:0;background:none;color:inherit;text-decoration:underline}
.cookies button:focus-visible,.cookies input:focus-visible,.cookies a:focus-visible{outline:3px solid #c9a24a;outline-offset:2px}
@media(min-width:900px){.cookies{left:auto;right:16px}}
@media(max-width:700px){.cookies{left:8px;bottom:calc(8px + env(safe-area-inset-bottom));width:calc(100vw - 16px);padding:14px 16px 12px;font-size:14px;line-height:1.4}
.cookies a{white-space:nowrap}.cookies p,.cookies label{margin-bottom:10px}.cookies .cookies__t{margin-bottom:2px}.cookies__b button{padding:8px 6px}}
@media(min-width:351px) and (max-width:700px){.cookies:not(.cookies--d){display:grid;grid-template-columns:1fr auto;align-items:center}.cookies:not(.cookies--d) p{grid-column:1/-1}.cookies:not(.cookies--d) .cookies__c{width:auto;margin:0 0 0 12px;padding:0 4px}}
@media(prefers-reduced-motion:no-preference){.cookies{animation:cookies .5s cubic-bezier(.2,.8,.2,1) both}@keyframes cookies{from{opacity:0;transform:translateY(18px)}}}`;
  let boite = null; const place = document.documentElement.classList;
  function fermer() { if (boite) boite.remove(); boite = null; place.remove('a-bandeau'); }
  function enregistrer(mesure, pub) {
    const avant = (chargeGa || chargeGtm) && choix;
    choix = { mesure, pub, date: Date.now() };
    try { localStorage.setItem(CLE, JSON.stringify(choix)); } catch (e) {}
    fermer();
    if (avant && (avant.mesure && !mesure || avant.pub && !pub)) {
      // accord retiré : on efface les cookies de Google, puis la page se recharge sans eux
      gtag('consent', 'update', etat(choix));
      const hotes = ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')];
      document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^_g(a|cl|id|at)/.test(n))
        .forEach(n => hotes.forEach(h => { document.cookie = n + '=; Max-Age=0; path=/' + h; }));
      location.reload();
    } else charger();
  }
  const lienInfos = [...document.querySelectorAll('footer a')].find(a => /(confidentialite|privacy)\.html$/.test(a.getAttribute('href') || ''));
  function ouvrir(detail, focus) {
    const reserve = !focus || place.contains('a-bandeau'); // le texte de la page se place au-dessus du bandeau
    fermer();
    boite = document.createElement('div');
    boite.className = 'cookies' + (detail ? ' cookies--d' : ''); boite.setAttribute('role', 'dialog'); boite.setAttribute('aria-label', 'Cookies'); boite.tabIndex = -1;
    const page = lienInfos ? lienInfos.getAttribute('href') : L('confidentialite.html', 'privacy.html');
    const infos = ` <a href="${page}#cookies">${L('En savoir plus', 'About cookies')}</a>`;
    const but = gtm ? L('pour compter les visites et savoir si mes publicités fonctionnent', 'to count visits and see whether my ads work') : L('pour compter les visites et améliorer le site', 'to count visits and improve the site');
    boite.innerHTML = `<p class="cookies__t">${L('Vous acceptez les cookies ?', 'Do you accept cookies?')}</p>
      <p>${L(`Avec votre accord, j’utilise les outils de Google ${but}. Sinon, le site marche pareil.`, `With your permission, I use Google tools ${but}. If not, the site works just the same.`)}${infos}</p>` +
      (detail ? `<label><input type="checkbox" data-c="mesure"${choix && choix.mesure ? ' checked' : ''}><span>${L('Mesure d’audience : pages vues, clics', 'Audience measurement: pages viewed, clicks')}</span></label>
      <label><input type="checkbox" data-c="pub"${choix && choix.pub ? ' checked' : ''}><span>${L('Publicité : savoir si une annonce vous a amené ici', 'Advertising: knowing whether an ad brought you here')}</span></label>` : '') +
      `<div class="cookies__b"><button type="button" data-b="non">${L('Tout refuser', 'Decline all')}</button><button type="button" data-b="oui">${L('Tout accepter', 'Accept all')}</button></div>` +
      (gtm ? `<button type="button" class="cookies__c" data-b="${detail ? 'garder' : 'detail'}">${detail ? L('Enregistrer mes choix', 'Save my choices') : L('Choisir', 'Choose')}</button>` : '');
    boite.addEventListener('click', e => {
      const b = e.target.closest('[data-b]'); if (!b) return;
      const coche = n => boite.querySelector(`[data-c=${n}]`).checked;
      if (b.dataset.b === 'detail') ouvrir(true, true);
      else if (b.dataset.b === 'garder') enregistrer(coche('mesure'), coche('pub'));
      else enregistrer(b.dataset.b === 'oui', b.dataset.b === 'oui' && gtm);
    });
    document.body.append(boite); place.toggle('a-bandeau', reserve);
    if (focus) boite.focus();
  }

  const style = document.createElement('style'); style.textContent = css; document.head.append(style);
  // lien permanent dans le pied de page, pour changer d'avis à tout moment
  const lien = document.createElement('a');
  lien.href = '#cookies'; lien.textContent = L('Gérer les cookies', 'Manage cookies');
  lien.addEventListener('click', e => { e.preventDefault(); ouvrir(gtm, true); });
  const li = lienInfos && lienInfos.closest('li'), boutons = document.querySelector('main .btn-row');
  if (li) { const n = document.createElement('li'); n.append(lien); li.after(n); }
  else if (lienInfos) lienInfos.after(' · ', lien);
  else if (boutons) { const n = document.createElement('p'); n.className = 't-small'; n.append(lien); boutons.after(n); } // page de remerciement, sans pied de page
  charger();
  formulaireRecu();
  if (!choix) ouvrir(false, false);
})();
