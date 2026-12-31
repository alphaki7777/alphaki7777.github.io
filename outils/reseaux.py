#!/usr/bin/env python3
"""Affiche les liens Instagram, TikTok, Facebook et LinkedIn dans le pied de page de toutes les pages.

1. Collez les adresses complètes ci-dessous (laissez vide un réseau qui n'existe pas).
2. Lancez : python3 outils/reseaux.py

Seuls les réseaux renseignés s'affichent. Le script remplit aussi « sameAs » dans les données structurées.
"""
import json
import pathlib
import re

RESEAUX = {
    "Instagram": "https://www.instagram.com/lemansconciergerie.fr",
    "TikTok": "https://www.tiktok.com/@lemansconciergerie.fr",
    "Facebook": "https://www.facebook.com/profile.php?id=61597810515777",
    "LinkedIn": "",   # ex. https://www.linkedin.com/...
}

ICONES = {
    "Instagram": '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6"/>',
    "TikTok": '<path d="M13.5 2.500v13a4.500 4.500 0 1 1-4.500-4.500"/><path d="M13.500 2.500c.4 3.500 2.700 5.600 6.250 5.800"/>',
    "Facebook": '<path d="M14.5 21v-7.5H17l.5-3h-3V8.8c0-1 .4-1.8 1.8-1.8h1.4V4.2C17.300 4.100 16.500 4 15.600 4 13 4 11.500 5.600 11.500 8.300v2.200H9v3h2.500V21"/>',
    "LinkedIn": '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.500V17M8 7.300v.1M12 17v-6.500M12 13.500c0-1.800 1-3 2.500-3s2.300 1.100 2.300 3V17"/>',
}

DOCS = pathlib.Path(__file__).resolve().parent.parent / "docs"
VIDE = "<!-- RESEAUX : aucun lien affiché tant que les adresses ne sont pas connues, voir A_COMPLETER.md --><!-- /RESEAUX -->"

actifs = {nom: url.strip() for nom, url in RESEAUX.items() if url.strip()}
for nom, url in actifs.items():
    if not re.fullmatch(r"https://[^\s\"<>]+", url):
        raise SystemExit(f"Adresse {nom} incorrecte : {url}")

bloc = VIDE
if actifs:
    liens = "".join(
        f'<li><a href="{url}" target="_blank" rel="noopener" aria-label="{nom}">'
        f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONES[nom]}</svg></a></li>'
        for nom, url in actifs.items()
    )
    bloc = f'<!-- RESEAUX --><ul class="mz-pied__reseaux">{liens}</ul><!-- /RESEAUX -->'

same_as = '"sameAs": ' + json.dumps(list(actifs.values()), ensure_ascii=False)
total = 0
for page in DOCS.rglob("*.html"):
    avant = page.read_text(encoding="utf-8")
    apres = re.sub(r"<!-- RESEAUX.*?<!-- /RESEAUX -->", lambda _: bloc, avant, flags=re.S)
    apres = re.sub(r'"sameAs": \[[^\]]*\]', lambda _: same_as, apres)
    if apres != avant:
        page.write_text(apres, encoding="utf-8")
        total += 1
print(f"{total} pages mises à jour, réseaux affichés : {', '.join(actifs) or 'aucun'}")
