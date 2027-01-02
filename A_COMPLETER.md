# À compléter

## 0. Nouveau design, publié le 31/12/2026

- [ ] **Photos de la maison de Mulsanne :** montrer les six photos retouchées à l'hôte et garder son accord écrit. Son accord portait sur les photos d'origine.
- [ ] **Vraie demande d'audit :** remplir le formulaire une fois et vérifier que l'e-mail arrive (regarder aussi dans les indésirables).
- [ ] **Essai sur un vrai iPhone :** le menu, les questions et Qui suis-je s'affichent bien (captures du 02/01/2027). Reste à vérifier le film de l'accueil, la page Mulsanne et le bandeau cookies.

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
| Adresse **LinkedIn** (Instagram, TikTok et Facebook sont en place) | Si une page Facebook « Le Mans Conciergerie » remplace le compte actuel, changer aussi son adresse. Coller les adresses dans `outils/reseaux.py`, puis lancer `python3 outils/reseaux.py`, qui met à jour le pied de page et les données pour Google partout. |
| Pays d'hébergement de **Web3Forms** (le service du formulaire) | À préciser dans la page Confidentialité. |

## 3. Google Analytics et Tag Manager

- [x] **Tag Manager :** `GTM-5CCCSJSW` est en place dans `docs/assets/suivi.js`. Le conteneur est encore vide : il servira à la publicité Google Ads.
- [x] **Google Analytics :** `G-50HTBL110H` est en place dans le même fichier.
- [ ] Dans Google Analytics, vérifier que les visites arrivent (Rapports > Temps réel), puis marquer `generate_lead`, `click_phone` et `click_whatsapp` comme événements clés.
- [ ] Ne pas activer la « collecte de données fournies par les utilisateurs » : la page Confidentialité dit que le contenu du formulaire n'est jamais envoyé à Google.

Rien n'est chargé avant l'accord du visiteur :

- Analytics se charge seulement s'il accepte la mesure d'audience ;
- Tag Manager se charge seulement s'il accepte la publicité.

**Ne créez pas de balise Google Analytics dans Tag Manager :** les visites seraient comptées deux fois. Pour les balises Google Ads, exigez `ad_storage`, `ad_user_data` et `ad_personalization`.

| Événement dans Analytics | Nom dans Tag Manager | Quand |
|---|---|---|
| `generate_lead` | `lmc_generate_lead` | Formulaire d'audit envoyé |
| `click_phone` | `lmc_click_phone` | Clic sur le téléphone |
| `click_whatsapp` | `lmc_click_whatsapp` | Clic sur WhatsApp |
| `click_email` | `lmc_click_email` | Clic sur l'e-mail |
| `click_audit` | `lmc_click_audit` | Clic sur « Audit gratuit » |
| `calculator_start` | `lmc_calculator_start` | Premier chiffre saisi dans le calculateur |
| `calculator_result` | `lmc_calculator_result` | Résultat du calculateur affiché |

## 4. À faire vous-même

- [ ] **Fiche Google Business Profile :** la terminer et la faire valider, avec le site `https://lemansconciergerie.fr`, le téléphone 07 70 88 31 62 et la commune, exactement comme sur le site.
- [ ] **Google Search Console** (https://search.google.com/search-console) : ajouter le domaine, le valider avec une ligne TXT chez OVH, puis envoyer `https://lemansconciergerie.fr/sitemap.xml`.
- [ ] **Bing Webmaster Tools** (https://www.bing.com/webmasters) : importer le site depuis Search Console. Bing alimente aussi Copilot. La clé IndexNow (`docs/2bb787e036d54d2363b8eafa4304c75f.txt`) permet de le prévenir des nouvelles pages.
- [ ] **Être cité par les IA :** se faire ajouter dans les comparatifs et annuaires qu'elles lisent (Toploc, Pages Jaunes, réseau de co-hôtes Airbnb), puis poser la question à ChatGPT, Gemini et Perplexity une fois par mois et noter la réponse. À chaque changement de prix, corriger aussi `docs/llms.txt`.
- [ ] **Avis de propriétaires :** en demander un sur la fiche Google à chaque client, sans rien offrir en échange. Les avis du site viennent de voyageurs, pas encore de propriétaires.
- [ ] **Liens locaux :** office de tourisme, mairies des communes desservies, annuaires d'artisans et de commerçants de la Sarthe, partenaires (agences, artisans, photographe). Quelques vrais liens valent mieux qu'un achat de liens.
- [ ] **Photo de vous** pour la page « Qui suis-je », et vraies photos avant/après.
- [ ] **Chaque printemps :** quand le Département publie le [plan de circulation des 24 Heures](https://www.sarthe.fr/actualites/24-heures-du-mans-plan-de-circulation), mettre à jour les pages de Mulsanne, Arnage et Ruaudin. Elles citent les routes fermées en 2026 et les dates des courses de 2027.

## 5. À décider

- **Page « 24 Heures du Mans » :** il existe un guide dans le blog, c'est lui qui est relié dans la colonne « Le Mans ». Une page de service dédiée serait utile pour Google et pour la publicité, si vous voulez que je l'écrive.
- **Avis et étoiles dans Google :** les avis de l'accueil ne sont pas déclarés dans les données pour Google. Ils concernent un logement, pas votre entreprise, et Google n'affiche pas d'étoiles pour les avis qu'une entreprise publie sur elle-même.
