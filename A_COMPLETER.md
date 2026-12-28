# À compléter

## 1. Assurance RC pro (en priorité)

Il me faut le nom de l'assureur et le numéro de contrat. En attendant, rien n'est affiché sur l'assurance. Le texte à remettre est prêt dans le code, sous le repère `TODO ASSURANCE RC PRO` :

- `docs/mentions-legales.html`
- `docs/en/legal-notice.html`
- `docs/cgv.html` (article 6)

## 2. Autres informations à me donner

| Quoi | Pourquoi |
|---|---|
| Confirmer le code postal **72230** de Mulsanne | Vous avez donné la rue et la commune, le code postal a été ajouté. Il est affiché dans le pied de page, les pages légales et les données pour Google. |
| Faire relire les **CGV** par un juriste | La phrase « Modèle à faire relire par un juriste avant usage » reste affichée en haut de la page tant que ce n'est pas fait. |
| Adresses **Facebook, LinkedIn** (Instagram et TikTok sont en place) | Seuls Instagram et TikTok sont affichés. Pour les autres : coller les adresses dans `outils/reseaux.py`, puis lancer `python3 outils/reseaux.py`, qui met à jour le pied de page et les données pour Google partout. |
| Pays d'hébergement de **Web3Forms** (le service du formulaire) | À préciser dans la page Confidentialité. |

## 3. Google Tag Manager et GA4

1. Créer une propriété sur https://analytics.google.com : elle donne un identifiant `G-…`.
2. Créer un conteneur sur https://tagmanager.google.com : il donne un identifiant `GTM-…`.
3. Remplacer `GTM-XXXX` et `G-XXXX` en haut de `docs/assets/suivi.js`. Le bandeau cookies apparaît alors tout seul. Avec les valeurs d'exemple, rien n'est chargé et aucun bandeau ne s'affiche.
4. Dans Tag Manager :
   - créer la balise Google avec l'identifiant `G-…`, en exigeant le consentement `analytics_storage` ;
   - régler la durée des cookies (`cookie_expires`) sur `33696000`, soit 13 mois, comme annoncé dans la page Confidentialité ;
   - pour les balises Google Ads, exiger `ad_storage`, `ad_user_data` et `ad_personalization` ;
   - créer un déclencheur « Événement personnalisé » pour chaque nom ci-dessous.

| Événement | Quand |
|---|---|
| `generate_lead` | Formulaire d'audit envoyé |
| `click_phone` | Clic sur le téléphone |
| `click_whatsapp` | Clic sur WhatsApp |
| `click_email` | Clic sur l'e-mail |
| `click_audit` | Clic sur « Audit gratuit » |
| `calculator_start` | Premier chiffre saisi dans le calculateur |
| `calculator_result` | Résultat du calculateur affiché |

Si vous n'utilisez pas Tag Manager, laissez `GTM-XXXX` et mettez seulement l'identifiant GA4 : il est chargé directement.

## 4. À faire vous-même

- [ ] **Fiche Google Business Profile :** la terminer et la faire valider, avec le site `https://lemansconciergerie.fr`, le téléphone 07 70 88 31 62 et la commune, exactement comme sur le site.
- [ ] **Google Search Console** (https://search.google.com/search-console) : ajouter le domaine, le valider avec une ligne TXT chez OVH, puis envoyer `https://lemansconciergerie.fr/sitemap.xml`.
- [ ] **Bing Webmaster Tools** (https://www.bing.com/webmasters) : importer le site depuis Search Console.
- [ ] **Avis de propriétaires :** en demander un sur la fiche Google à chaque client, sans rien offrir en échange. Les avis du site viennent de voyageurs, pas encore de propriétaires.
- [ ] **Liens locaux :** office de tourisme, mairies des communes desservies, annuaires d'artisans et de commerçants de la Sarthe, partenaires (agences, artisans, photographe). Quelques vrais liens valent mieux qu'un achat de liens.
- [ ] **Photo de vous** pour la page « Qui suis-je », et vraies photos avant/après.

## 5. À décider

- **Page « 24 Heures du Mans » :** il existe un guide dans le blog, c'est lui qui est relié dans la colonne « Le Mans ». Une page de service dédiée serait utile pour Google et pour la publicité, si vous voulez que je l'écrive.
- **Avis et étoiles dans Google :** les avis de l'accueil ne sont pas déclarés dans les données pour Google. Ils concernent un logement, pas votre entreprise, et Google n'affiche pas d'étoiles pour les avis qu'une entreprise publie sur elle-même.
