# Résultats

Mesures Lighthouse faites en local le 27/12/2026, une mesure par page avant et une après. Ordre des scores : performance / accessibilité / bonnes pratiques / SEO. « Affichage » est le temps d'apparition du plus gros élément (LCP).

## Mobile

| Page | Avant | Après | Affichage avant | Affichage après |
|---|---|---|---|---|
| Accueil | 91 / 100 / 100 / 100 | 99 / 100 / 100 / 100 | 3,4 s | 2,0 s |
| Accueil EN | 99 / 100 / 100 / 100 | 99 / 100 / 100 / 100 | 2,0 s | 2,0 s |
| Tarifs | 99 / 100 / 100 / 100 | 99 / 100 / 100 / 100 | 1,9 s | 1,9 s |
| Services | 99 / 100 / 100 / 100 | 99 / 100 / 100 / 100 | 1,7 s | 1,7 s |
| FAQ | 99 / 100 / 100 / 100 | 99 / 100 / 100 / 100 | 1,7 s | 1,7 s |
| Mulsanne | 96 / 100 / 100 / 100 | 96 / 100 / 100 / 100 | 2,6 s | 2,7 s |
| Article 24 Heures | 97 / 96 / 100 / 100 | 97 / 96 / 100 / 100 | 2,6 s | 2,6 s |
| Mentions légales | 100 / 100 / 100 / 69 | 100 / 100 / 100 / 69 | 1,4 s | 1,4 s |

## Ordinateur

| Page | Avant | Après | Affichage avant | Affichage après |
|---|---|---|---|---|
| Accueil | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 0,6 s | 0,6 s |
| Accueil EN | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 0,6 s | 0,6 s |
| Tarifs | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 0,4 s | 0,7 s |
| Services | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 0,4 s | 0,4 s |
| FAQ | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 0,4 s | 0,4 s |
| Mulsanne | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 0,5 s | 0,6 s |
| Article 24 Heures | 100 / 96 / 100 / 100 | 100 / 96 / 100 / 100 | 0,6 s | 0,6 s |
| Mentions légales | 100 / 100 / 100 / 69 | 100 / 100 / 100 / 69 | 0,3 s | 0,3 s |

Page de Mulsanne complétée le 30/12/2026, avec six photos : 95 en performance sur mobile (96 juste avant, dans les mêmes conditions), affichage en 2,8 s au lieu de 2,7 s.

Une variation de quelques dixièmes de seconde entre deux mesures est normale. Le vrai gain est sur l'accueil mobile : le téléphone ne précharge plus la grande photo prévue pour l'ordinateur.

**Mentions légales, 69 en SEO :** c'est voulu. La page est en `noindex`, comme demandé, et Lighthouse enlève des points pour cela.

**Après activation de Google :** ces mesures sont faites sans Tag Manager ni GA4. Les scores des visiteurs qui acceptent les cookies baisseront un peu.

## Contrôles

| Contrôle | Résultat |
|---|---|
| Liens internes et ancres, 56 pages | Aucun lien cassé |
| Erreurs dans la console, 56 pages en largeur mobile | Aucune |
| Débordement horizontal sur mobile | Aucun |
| Un seul H1, hiérarchie des titres | Correct partout |
| Titres 50 à 60 caractères, descriptions 140 à 155, tous uniques (43 pages indexables) | Correct partout |
| Canonical absolue, hreflang réciproques | Correct partout |
| JSON-LD | JSON valide sur toutes les pages. Contrôle local : à confirmer avec l'outil de Google une fois en ligne, https://search.google.com/test/rich-results |
| Sitemap | Les 43 pages indexables, et elles seules |
| Suivi Google, testé avec de faux identifiants | Rien n'est chargé avant l'accord. Les 7 événements partent après l'accord. Le retrait efface les cookies. |

Validation HTML (html-validate) : il reste des remarques de forme sans effet pour les visiteurs, comme `type` non précisé sur des boutons, espaces insécables dans les numéros de téléphone, `doctype` en minuscules, et le calculateur, qui n'a pas de bouton d'envoi parce qu'il se met à jour tout seul.

## Non corrigé, car cela touche au design

- Article « 24 Heures » : un texte a un contraste un peu faible (accessibilité à 96).

## Non vérifié

- L'envoi réel du formulaire : l'essai a été fait avec une réponse simulée.
- Le suivi avec de vrais identifiants Google.
