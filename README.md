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
src/partials/                en-tête, pied de page, icônes, références, gabarit commun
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

Adresse : **https://ifpqa.com**, réglée par défaut dans `build.py`. `python build.py` produit les URL absolues (canonical, og:url, og:image, données structurées), `robots.txt` et `sitemap.xml`.

1. Lancer `python build.py`. Pour une préproduction sur une autre adresse : `IFPQA_SITE_URL=https://test.ifpqa.com python build.py` (sous PowerShell : `$env:IFPQA_SITE_URL="https://test.ifpqa.com"; python build.py`).
2. Publier à la racine de ifpqa.com : les pages HTML, `assets/`, `robots.txt` et `sitemap.xml`, sans `src/`, `_audit/` ni `build.py`.
3. Chez l’hébergeur : activer HTTPS, rediriger `www.ifpqa.com` vers `ifpqa.com`, et activer la compression gzip ou brotli (HTML, CSS, JS).
4. Après la mise en ligne : déclarer `https://ifpqa.com/sitemap.xml` dans Google Search Console.

## Ajouter des photos à la galerie

Pour chaque photo : 3 tailles WebP (400, 800 et 1400 px de large, sans dépasser la taille d’origine) dans `assets/img/`, puis une entrée dans `src/pages/galerie.html` avec sa catégorie (`data-cat` : `engins`, `classe`, `promotions`, `securite`, `mecanique` ou `entreprise`) et un texte alternatif. Lancer ensuite `python build.py`.
