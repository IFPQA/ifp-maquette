# Site vitrine IFPQA

Site de l’Institut de Formation Professionnelle Québec Afrique (Ouagadougou), réalisé par HABEK.
Contenu validé par IFPQA (décembre 2026).

## Lancer le site en local

Depuis ce dossier :

```
python -m http.server 8080
```

Puis ouvrir http://localhost:8080 dans le navigateur.
Un double-clic sur `index.html` fonctionne aussi. Les polices (Barlow, Barlow Condensed) sont hébergées dans `assets/fonts/` : aucune connexion n’est nécessaire.

## Présenter sur smartphone

1. Ordinateur et téléphone sur le même Wi-Fi.
2. Lancer `python -m http.server 8080 --bind 0.0.0.0`.
3. Sur le téléphone, ouvrir `http://<adresse IP de l’ordinateur>:8080` (voir `ipconfig`).

Pour tester sur ordinateur : outils de développement de Chrome (F12), puis mode appareil (Ctrl+Maj+M).

## Structure

```
index.html … contact.html   pages générées (ne pas modifier directement)
src/partials/                en-tête, pied de page, icônes, gabarit commun
src/pages/                   contenu de chaque page
assets/css/styles.css        styles (mobile d’abord), source à modifier
assets/css/styles.min.css    version réduite générée par build.py (ne pas modifier)
assets/fonts/                polices WOFF2
assets/js/main.js            menu, galerie, formulaire WhatsApp
assets/img/                  photos d’IFPQA (WebP 400/800/1400 px), logo
build.py                     assemble src/ en pages HTML
```

Après une modification dans `src/`, lancer `python build.py`.

## Mise en ligne

1. Construire avec l’adresse définitive, pour obtenir canonical, og:url et une og:image absolue :
   - Windows (PowerShell) : `$env:IFPQA_SITE_URL="https://exemple.bf"; python build.py`
   - macOS / Linux : `IFPQA_SITE_URL=https://exemple.bf python build.py`
2. Publier le dossier (pages HTML, `assets/`), sans `src/`, `_audit/` ni `build.py`.
3. Activer la compression gzip ou brotli chez l’hébergeur (HTML, CSS, JS).

## En attente d’IFPQA

- Numéro de téléphone à remplacer (lequel, et par quel numéro).
- Nouvelles photos pour la galerie : 3 tailles WebP (400, 800 et 1400 px) dans `assets/img/`, une entrée par photo dans `src/pages/galerie.html`.
