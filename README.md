# Maquette – Site vitrine IFPQA

Proposition de maquette réalisée par HABEK pour l’Institut de Formation Professionnelle Québec Afrique (Ouagadougou).
Maquette non validée par l’IFPQA. Ne pas publier sans son accord.

## Lancer la maquette

Depuis ce dossier :

```
python -m http.server 8080
```

Puis ouvrir http://localhost:8080 dans le navigateur.
Un double-clic sur `index.html` fonctionne aussi. Les polices viennent de Google Fonts : il faut une connexion internet pour avoir le rendu exact.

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
assets/css/styles.css        styles (mobile d’abord)
assets/js/main.js            menu, galerie, formulaire WhatsApp
assets/img/                  photos de l’IFPQA (WebP 400/800/1400 px), logo
build.py                     assemble src/ en pages HTML
```

Après une modification dans `src/`, lancer `python build.py`.

## Avant une mise en ligne

- Faire valider par l’IFPQA les tarifs, horaires, adresse précise et numéros.
- Retirer `<meta name="robots" content="noindex">` dans `src/partials/layout.html`.
- Retirer la mention « Proposition de maquette réalisée par HABEK » dans `src/partials/footer.html`.
- Plan d’accès ajouté sur la page Contact (emplacement fourni par l’IFPQA en décembre 2026 : Patte d’Oie, Ouagadougou, code Google 8FGW+VP3). Frais d’inscription de 25 000 F confirmés à la même date.
