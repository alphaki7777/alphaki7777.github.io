# Audit SEO / SMO / SEA du site

Site : https://lemansconciergerie.fr · code dans `docs/` · relevé du 27/12/2026, avant corrections.

## Pages

56 fichiers HTML dans `docs/` :

| Groupe | Fichiers |
|---|---|
| Pages principales FR | `index`, `services`, `tarifs`, `qui-suis-je`, `faq`, `contact`, `blog`, `que-faire-au-mans`, `co-hote-airbnb-le-mans`, `gestion-location-courte-duree-le-mans` |
| Pages communes FR (10) | `conciergerie-` allonnes, arnage, change, coulaines, la-chapelle-saint-aubin, mulsanne, ruaudin, saint-saturnin, sarge-les-le-mans, yvre-l-eveque |
| Articles FR (13) | dossier `blog/` |
| Pages légales et techniques FR (noindex) | `mentions-legales`, `cgv`, `confidentialite`, `merci`, `404` |
| Pages principales EN | `en/` index, services, pricing, about, faq, blog, things-to-do-in-le-mans |
| Articles EN (3) | dossier `en/blog/` |
| Pages légales et techniques EN (noindex) | `en/` legal-notice, privacy, thank-you, 404 |
| Redirections d'anciennes adresses (noindex) | `audit`, `conciergerie-airbnb`, `en/audit`, `en/airbnb-booking-management` |

Il n'y a pas de fichier commun pour le `<head>` et le pied de page : ils sont recopiés dans chaque page. Deux modèles coexistent :

- **modèle A** (43 pages) : `assets/site-kit.min.css` + `assets/gardea.js`, pied de page `<footer class="footer closing">` ;
- **modèle B** (9 pages : « Que faire au Mans », blog EN, 6 articles) : `assets/site.css` + `assets/site.js`, pied de page `<footer class="site-foot">`.

## Ce qui était déjà en place

| Élément | État de départ |
|---|---|
| `<html lang>` | Présent partout, `fr` ou `en` selon la page |
| Favicon | `favicon.svg` et `apple-touch-icon.png` (180 px) ; pas de `favicon.ico`, PNG 48 px lié sur quelques pages seulement |
| `sitemap.xml` | Présent, avec `lastmod` et hreflang |
| `robots.txt` | Présent, sitemap déclaré, aucune page utile bloquée |
| CNAME | `lemansconciergerie.fr` |
| Mesure d'audience | Umami (sans cookie) sur 52 pages ; pas de GTM ni de GA4 |
| Bandeau cookies | Un ancien code, inactif, dans `assets/site.js` (9 pages) ; aucun sur les autres |
| H1 | Un seul par page |
| Canonical | Présente et absolue partout |
| JSON-LD | Présent partout, JSON valide ; FAQ : chaque question et réponse du JSON-LD est visible sur la page |
| Images | `width`, `height` et WebP partout ; `loading="lazy"` hors en-tête |

## Ce qu'il fallait corriger

- Mentions « à compléter » visibles (assurance) dans les mentions légales FR et EN et dans les CGV.
- SIRET écrit de deux façons (avec et sans espaces).
- Image de partage nommée `partage-gardea.jpg`, un ancien nom.
- Chaque avis présent quatre fois dans le code de l'accueil.
- Titre H2 « Pied de page » sur `index`, `contact` et `en/index`.
- `cgv.html` déclarait `/en/` comme version anglaise, sans réciprocité.
- Adresse « 72000 Le Mans » dans les données structurées, différente de celle des mentions légales (72230 Mulsanne).
- Titres et descriptions hors des longueurs demandées sur de nombreuses pages.
- `twitter:title`, `twitter:description`, `twitter:image`, `og:image:width` et `og:image:height` absents.

## Pages communes : contenu unique ou non

Comparaison du texte principal de chaque page après avoir remplacé le nom de la commune par un mot neutre (suites de 5 mots communes à deux pages).

| Page | Page la plus proche | Ressemblance |
|---|---|---|
| Allonnes | Yvré-l'Évêque | 27 % |
| Coulaines | Yvré-l'Évêque | 29 % |
| Sargé-lès-le-Mans | Yvré-l'Évêque | 30 % |
| Arnage | Ruaudin | 15 % (31 % avant le 30/12) |
| Changé | Sargé-lès-le-Mans | 28 % |
| La Chapelle-Saint-Aubin | Changé | 15 % (31 % avant le 31/12) |
| Mulsanne | Changé | 13 % (31 % avant le 30/12) |
| Ruaudin | Saint-Saturnin | 15 % (31 % avant le 30/12) |
| Saint-Saturnin | Yvré-l'Évêque | 13 % (32 % avant le 31/12) |
| Yvré-l'Évêque | Sargé-lès-le-Mans | 31 % |

**Aucune page n'est trop proche d'une autre.** Chacune a sa situation, ses repères et son conseil. La part commune vient surtout du paragraphe sur les prix, de la liste des secteurs et du bloc « audit gratuit ». Les plus courtes, à enrichir en premier un jour : Yvré-l'Évêque, Sargé-lès-le-Mans, Changé, Coulaines et Allonnes (370 à 440 mots).

**30 décembre 2026 :** les pages de Mulsanne, Arnage et Ruaudin ont été complétées. Elles font maintenant 880 à 1 060 mots, au lieu de 380 : routes fermées pendant les courses, bus et tram, lieux utiles, quatre questions par page, et les photos d'une maison pour Mulsanne. Les informations locales viennent des mairies, du Département de la Sarthe, de la Setram, de l'Insee et des sites officiels des courses.

**31 décembre 2026 :** les pages de Saint-Saturnin et de La Chapelle-Saint-Aubin ont été complétées à leur tour (environ 950 à 1 100 mots, au lieu de 340). Une erreur a été corrigée : le cinéma est à Saint-Saturnin, pas à La Chapelle-Saint-Aubin. Sources : les deux mairies, l'Insee, la Setram et le site du Classic British Welcome.

## 24 Heures du Mans

Il n'existe pas de page de service dédiée. Le sujet est traité par un article complet, `blog/louer-son-logement-24-heures-du-mans.html` (et sa version anglaise). C'est vers lui que pointe l'entrée « 24 Heures du Mans » du bloc « Le Mans » du pied de page. Une vraie page « Conciergerie pendant les 24 Heures du Mans » serait utile pour les recherches et la publicité, mais il faut d'abord ton offre exacte pour cette semaine-là.
