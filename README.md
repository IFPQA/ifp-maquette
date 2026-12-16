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

Le site est hébergé sur **Cloudflare Workers** (projet `ifp-maquette`, relié au dépôt GitHub, branche `main`) et servi sur **https://ifpqa.com**. Chaque fusion dans `main` redéploie le site.

Réglages du projet (Paramètres → Build) :

- Commande de construction : `mkdir -p dist && cp -r *.html *.txt *.xml assets dist`
- Commande de déploiement : `npx wrangler deploy --assets dist --name ifp-maquette --compatibility-date 2025-06-01`

La construction copie uniquement le site dans `dist/` : `src/`, `_audit/`, `build.py` et le README ne sont pas publiés. `wrangler.jsonc` fait afficher `404.html` pour toute adresse inconnue.

Cloudflare sert les pages sans « .html » (`/formations`) et redirige `formations.html` vers cette adresse. Le sitemap, les balises canonical et og:url utilisent donc ces adresses courtes.

Avant chaque envoi : modifier `src/`, lancer `python build.py`, puis commiter les pages générées. Pour une préproduction sur une autre adresse : `IFPQA_SITE_URL=https://test.ifpqa.com python build.py`.

Côté Cloudflare : « Always Use HTTPS » activé, `www.ifpqa.com` ajouté comme domaine et redirigé vers `ifpqa.com`. Sitemap à déclarer dans Google Search Console : `https://ifpqa.com/sitemap.xml`.

## Ajouter des photos à la galerie

Pour chaque photo : 3 tailles WebP (400, 800 et 1400 px de large, sans dépasser la taille d’origine) dans `assets/img/`, puis une entrée dans `src/pages/galerie.html` avec sa catégorie (`data-cat` : `engins`, `classe`, `promotions`, `securite`, `mecanique` ou `entreprise`) et un texte alternatif. Lancer ensuite `python build.py`.
