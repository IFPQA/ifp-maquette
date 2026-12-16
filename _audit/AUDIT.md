# Audit du site IFPQA : Phase 1 (lecture seule)

Aucun fichier du site n'a été modifié. Tout ce qui suit est mesuré ou lu dans le code, avec sa preuve.
Réalisé à partir du commit `80781a1` (site) ; état de référence dans `_audit/avant/`.

**Sources de l'audit :** `/ui-ux-pro-max:ui-ux-pro-max` (base de 141 règles UX et recommandation de design), `/emil:find-animation-opportunities`, `/emil:improve-animations`, plus des mesures Chromium (Playwright).

## 1. Verdict en cinq lignes

1. Le site est déjà solide : mobile d'abord, images responsives, structure claire, identité forte, aucune erreur console, aucun débordement horizontal. **La direction artistique n'a pas besoin de changer.**
2. Trois défauts de **robustesse** sont vérifiés : tout le contenu animé reste invisible sans JavaScript (14 blocs sur 14 à l'accueil), les cartes 3 et 4 du carrousel mobile sont vides tant qu'on ne les a pas balayées, et le survol des cartes dure 600 ms à cause d'un conflit de cascade CSS.
3. Trois défauts d'**accessibilité** : le vert WhatsApp (3,51:1) et le sur-titre rouge sur sable (4,14:1) sont sous le seuil AA, et l'anneau de focus jaune est à **1,99:1** sur fond clair.
4. Sur un petit Android (360×640), **le bouton WhatsApp du héros est entièrement masqué** par la barre d'action fixe, qui le répète.
5. Le CLS (jusqu'à 0,108 à 768 px) vient d'un seul endroit : l'échange de police Barlow dans le héros.

## 2. Mesures de référence

Chromium, cache désactivé, profil « Android d'entrée de gamme » (CPU ×4, ~1,6 Mb/s, 150 ms), médiane de 3 passages, chargement initial. Détail dans `_audit/avant/metrics.json`.

| Page | Poids initial 390 px | LCP 390 px | CLS 390 px | CLS 768 px | LCP 1440 px | CLS 1440 px |
|---|---|---|---|---|---|---|
| Accueil | 642 Ko / 16 req. | 1164 ms | 0,054 | **0,108** | 3344 ms | 0,053 |
| Formations | 466 Ko / 13 req. | 1048 ms | 0,033 | 0,054 | 2856 ms | 0,008 |
| Admission | 271 Ko / 11 req. | 1008 ms | 0,092 | 0,072 | 2292 ms | 0,010 |
| L'institut | 411 Ko / 13 req. | 1564 ms | 0,029 | 0,004 | 3116 ms | 0,020 |
| Galerie | 591 Ko / 26 req. | 1052 ms | 0,035 | 0,078 | 3384 ms | 0,013 |
| Contact | 302 Ko / 12 req. | 1236 ms | 0,035 | 0,033 | 2192 ms | 0,016 |

À retenir : le poids et le LCP **mobiles sont bons** (1,0 à 1,6 s sur réseau lent). Le seuil « bon » du CLS est 0,1 : l'accueil à 768 px le dépasse. Sources des décalages relevées : `h1` + `span.hero-badge` (accueil), `ul.cond-list` et `li` (admission), `section.section` (galerie). Cause : police Google Fonts qui arrive après le premier rendu, avec un repli (`Arial Narrow`) aux métriques différentes.

Note de méthode : le poids « libre » de `metrics.json` est mesuré après défilement complet (images différées incluses), donc plus élevé que le poids initial ci-dessus.

## 3. Statut des problèmes déjà repérés (a) à (j)

| | Problème | Statut | Preuve |
|---|---|---|---|
| a | Contrastes WhatsApp et sur-titre | **Confirmé** | Blanc sur vert `#1c9d4f` : 3,51:1. Sur-titre rouge `#e0262b` : 4,61:1 sur fond clair mais **4,14:1 sur sable** (`.eyebrow`, `styles.css:135`). Texte de 15 à 17 px, donc le seuil est 4,5:1. |
| b | `.reveal` invisible sans JS | **Confirmé** | JS désactivé : 14 blocs sur 14 à `opacity:0` à l'accueil (`styles.css:406`). |
| c | Survol non protégé | **Confirmé** | 0 occurrence de `@media (hover:hover)` dans la feuille. Concerne `styles.css:72`, `216`, `353`. |
| d | Carrousel sans indicateur | **Confirmé, aggravé** | Pas d'indicateur et cartes 3 et 4 à `opacity:0` tant qu'elles ne sont pas balayées (mesuré : `[1,1,0,0]`). Voir M-03. |
| e | Contact : 9 cartes de même poids | **Confirmé** | 9 `.contact-card` identiques (2 WhatsApp, 3 téléphones, e-mail, adresse, zones, Facebook). |
| f | Formulaire sans confirmation | **Confirmé** | `main.js:161` ouvre WhatsApp sans aucun changement d'état sur la page. Les erreurs n'apparaissent qu'à la soumission (`main.js:148-149`). |
| g | Polices non auto-hébergées | **Confirmé** | `layout.html:20`, aucun `@font-face` ni préchargement. C'est la source du CLS. |
| h | Styles inline | **Confirmé, corrigé** | **6** `style=""`, pas 5 : 5 dans `index.html` (lignes 40, 49, 58, 67, 105) et 1 dans `galerie.html:51`. |
| i | Métadonnées | **Confirmé** | `{{canonical}}` géré dans `build.py:34` mais absent de `layout.html`. `og:image` relatif (`layout.html:15`), pas d'`og:url`, pas de `twitter:card`. |
| j | Galerie : h2, focus trap | **Confirmé** | `galerie.html` : un `h1`, zéro `h2`. La visionneuse a `role="dialog"` et `aria-modal` et rend le focus à la fermeture, mais **aucun piège de focus** (`main.js:116-120`, seul Échap et les flèches sont gérés). |

## 4. Constats classés (impact × effort)

Légende : **Impact** H / M / B (haut, moyen, bas). **Effort** S / M / L (petit, moyen, grand). Priorité = impact élevé et effort faible d'abord.
Chaque ligne indique la phase où le correctif serait appliqué si vous le retenez.

### 4.1 Robustesse et accessibilité (à traiter en premier)

| ID | Impact | Effort | Constat | Preuve | Correctif proposé | Phase |
|---|---|---|---|---|---|---|
| **A-01** | H | S | Anneau de focus jaune illisible sur fond clair | `:focus-visible { outline: 3px solid var(--yellow) }` (`styles.css:49`). Jaune `#f5a623` sur papier : **1,99:1** ; sur sable 1,79:1 ; sur le bouton vert 1,73:1 ; sur marine 7,38:1. Seuil WCAG 1.4.11 : 3:1. | Anneau à deux couleurs (marine + liseré clair), ou anneau marine sur fonds clairs et jaune sur fonds sombres, via un jeton `--focus-ring`. | 2 |
| **A-02** | H | S | Contraste blanc sur vert WhatsApp insuffisant | 3,51:1 sur `.btn-wa` (`styles.css:63`) et la barre d'action (`:124`). Texte gras de 16,8 px : pas « grand texte ». | Assombrir le vert jusqu'à ≥ 4,5:1 (calcul vérifié), garder le blanc. | 2 |
| **A-03** | M | S | Sur-titre rouge sous le seuil sur sable | 4,14:1 (`.eyebrow`, `:135`), 15 px. | Rouge plus sombre pour le texte (jeton sémantique distinct du rouge décoratif). | 2 |
| **R-01** | H | S | Tout le contenu animé est invisible sans JS | Accueil : 14/14 blocs à `opacity:0` ; 4 titres de section masqués. Idem institut (12), admission (4), contact (2). | Classe `js` posée sur `<html>` par un script inline avant le CSS ; `.reveal` ne masque que si `.js` est présent. | 3 |
| **R-02** | H | S | Premier écran d'un petit Android : bouton WhatsApp du héros masqué | 360×640 : boutons du héros à y=590 et y=652, barre d'action à y=576 → « Voir les formations » coupé, WhatsApp entièrement caché. La barre répète le même WhatsApp. Capture : `preuves/premier-ecran-360x640.webp`. | Revoir la hauteur du héros (`min(88svh,760px)`, `styles.css`) et la hiérarchie des CTA sur mobile : un seul WhatsApp visible, barre dégagée. **Choix subjectif : 2 options à comparer.** | 3 |
| **M-03** | H | S | Carrousel mobile : cartes 3 et 4 vides jusqu'au balayage | Mesuré à `opacity:0` au chargement ; elles apparaissent en fondu de 600 ms *pendant* le balayage. `.reveal` appliqué aux éléments du carrousel. | Révéler le conteneur, pas les cartes, sur mobile. Ajouter un indicateur de position. | 3 |
| **A-04** | M | S | Visionneuse sans piège de focus | `main.js:99-105` ; le focus peut sortir vers la page derrière. | Piège de focus (Tab/Maj+Tab) ou `inert` sur `main` et le pied de page à l'ouverture. | 3 |
| **A-05** | M | S | Menu mobile : le focus peut aller derrière le panneau | Le panneau plein écran couvre la page mais le contenu reste atteignable au clavier. | `inert` sur `main`/pied de page tant que le menu est ouvert ; focus sur le premier lien. | 3 |
| **A-06** | B | S | Galerie sans `h2` | 0 `h2`, saut de `h1` aux contenus. | Un `h2` (masquable visuellement) pour la grille et un pour les filtres. | 3 |
| **A-07** | M | S | Reduced-motion supprime tout, y compris le feedback | `styles.css:408-410` : `transition: none !important` sur `*`. Mesuré à 0 s sur `.btn` et `.nav`. Le défilement des puces (`main.js:57`, `behavior:"smooth"`) ignore, lui, le réglage. | « Moins, pas zéro » : garder les fondus d'opacité et de couleur (150-200 ms), retirer les déplacements ; `behavior` conditionné à `matchMedia`. | 2 |

### 4.2 Mobile et mise en page

| ID | Impact | Effort | Constat | Preuve | Correctif proposé | Phase |
|---|---|---|---|---|---|---|
| **M-01** | M | M | Page Contact : aucune hiérarchie | 9 cartes identiques, 5 numéros. L'action principale (WhatsApp) est noyée. | WhatsApp en action primaire, téléphones regroupés, adresse et zones en bloc d'information. **Choix subjectif : 2 options à comparer.** | 3 |
| **M-02** | M | S | Formulaire : pas de confirmation, erreurs seulement à l'envoi | `main.js:148-161`. | Validation au `blur`, message d'erreur animé légèrement, état « Ouverture de WhatsApp… » puis « Message prêt » avec rappel du numéro. | 3 |
| **M-04** | M | S | Pas de `touch-action: manipulation` global, ni de `-webkit-tap-highlight-color` maîtrisé | Seul usage de `touch-action` : `pan-y` sur la visionneuse (`styles.css:362`) ; aucun `tap-highlight`. Le survol reste « collé » au toucher (voir D-03). | Passe `mobile-native` : tap highlight, délai de tap, `overscroll-behavior`, tailles de saisie à 16 px. | 3 |
| **M-05** | B | M | Tableaux de tarifs : dense sur mobile | `formations.html` : tableaux à 3 colonnes dans `.table-wrap` à défilement. | Cartes empilées sous 640 px (même contenu, mise en forme différente). | 3 |
| **M-06** | B | M | Rythme monotone sur ordinateur | Alternance papier/sable et motif répété sur-titre + titre + intro sur chaque section. | Varier les compositions (colonne décalée, bandeau de chiffres, citation) sans changer le contenu. **Choix subjectif.** | 3 |

### 4.3 Performance et technique

| ID | Impact | Effort | Constat | Preuve | Correctif proposé | Phase |
|---|---|---|---|---|---|---|
| **P-01** | H | M | CLS dû à l'échange de police | Accueil 768 px : 0,108 ; source `h1` + `.hero-badge`. Repli `Arial Narrow` (`styles.css:19`). | Auto-héberger Barlow et Barlow Condensed en WOFF2 (sous-ensemble latin), `preload`, repli ajusté (`size-adjust`). | 2 ou 5 |
| **P-02** | B | S | Dépendance à un service externe | `layout.html:18-20` : 2 origines tierces à chaque page. | Réglé par P-01. | 2 ou 5 |
| **P-03** | B | S | Images volumineuses sur grands écrans | `*-1400.webp` jusqu'à 292 Ko ; LCP 1440 px entre 2,2 et 3,4 s sur réseau lent. | Réexporter les variantes 1400 avec une qualité plus basse ; aucun changement de rendu visible attendu. | 5 |
| **T-01** | M | S | Six `style=""` inline | Voir (h). | Classes dédiées (`.arrow-blue`, `.note-spaced`). | 2 |
| **T-02** | M | S | Gabarit incomplet | Voir (i). | `canonical`, `og:url`, `og:image` absolu via variable de build, `twitter:card`. `noindex` conservé. | 2 |
| **T-03** | B | S | Fins de ligne | Les pages commitées sont en CRLF (générées sous Windows), `build.py` sous Linux produit du LF : chaque reconstruction réécrit les 6 fichiers entiers. | Ajouter un `.gitattributes` (`*.html text eol=lf`) pour que les diffs restent lisibles. Contenu identique vérifié. | 2 |

### 4.4 Mouvement existant (`/emil:improve-animations`)

Recon : CSS pur, aucune bibliothèque, aucun `@keyframes`, aucun `transition: all`, aucun `scale(0)`, aucun `will-change`, aucun jeton de courbe ni de durée. Toutes les transitions sont en `ease` par défaut. Personnalité : sobre et professionnelle.
Fréquence : survol et appui = dizaines par jour ; menu et visionneuse = occasionnel ; apparition au défilement = à chaque section de chaque page.

| ID | Sévérité | Catégorie | Lieu | Constat | Correctif |
|---|---|---|---|---|---|
| **D-01** | **HAUT** | Cohésion | `styles.css:204` vs `:406` | **Conflit de cascade.** `.reveal` (déclarée après `.card`) écrase sa `transition`. Mesuré : `a.card.reveal` = `opacity .6s, transform .6s`. Le survol des cartes dure donc **600 ms** au lieu de 200 ms, et l'ombre n'est plus transitionnée. | Limiter la transition d'apparition à l'état d'entrée (la retirer une fois `.is-visible` posée), et redonner à la carte sa transition de survol, sur `transform` seulement. |
| **D-02** | **HAUT** | Easing et durée | `styles.css:406` | `.reveal` : 600 ms en `ease` sur ~32 blocs (14 accueil, 12 institut, 4 admission, 2 contact). Hors budget (< 300 ms pour l'UI), courbe d'entrée trop molle, rythme uniforme. Risque de zones vides pendant un défilement rapide (non mesuré). | 350-400 ms, `cubic-bezier(0.23, 1, 0.32, 1)`, déplacement 8 px au lieu de 14, stagger de 40-60 ms plafonné par groupe. |
| **D-03** | MOYEN | Accessibilité | `:72`, `:216`, `:353` | Mouvements au survol non protégés (`translateY(-3px)`, `translateX(3px)`, zoom 1,04 en 350 ms). Au toucher, le survol reste collé après le tap. | `@media (hover: hover) and (pointer: fine)` ; réduire le soulèvement à 2 px ; zoom de la galerie à 200 ms ou supprimé. |
| **D-04** | MOYEN | Physicalité | seul `.btn:active` (`:60`) | Pas de retour d'appui sur la barre d'action (`.action-bar a`, `:124`), le bouton du menu, les cartes, les filtres, les puces, les cartes de contact, les boutons de la visionneuse. La barre d'action est le CTA le plus touché sur mobile. | `:active { transform: scale(.97) }`, `160ms var(--ease-out)`. |
| **D-05** | MOYEN | Performance | `styles.css:216` | L'ombre du survol (36 px de flou) est un repaint à chaque image si on la transitionne. Aujourd'hui elle ne l'est pas (voir D-01), mais la réparation de D-01 ne doit pas l'introduire. | Ombre portée sur un pseudo-élément dont on anime l'`opacity`. |
| **D-06** | MOYEN | Accessibilité | `styles.css:408-410`, `main.js:57` | Voir A-07. | Voir A-07. |
| **D-07** | MOYEN | Easing | `styles.css:96-104` | Menu mobile : entrée et sortie symétriques de 200 ms en `ease`. L'entrée doit être en ease-out, la sortie plus rapide. | Entrée 200 ms `var(--ease-out)`, sortie 150 ms. |
| **D-08** | BAS | Cohésion | `:58`, `:71`, `:102`, `:204`, `:353`, `:406` | 6 durées écrites à la main (.15, .2, .35, .6 s), aucune courbe nommée. | Jetons `--ease-out`, `--ease-in-out`, `--ease-drawer` et `--dur-*` dans les fondations. |
| **D-09** | BAS | Easing | `:58` | `.btn` : appui en `.15s ease`. Le survol de couleur en `ease` est correct. | `160ms var(--ease-out)` pour le transform. |
| **D-10** | BAS | Cohésion | `.reveal` | Quatre cartes qui apparaissent en même temps sur ordinateur, sans stagger. | Un stagger court (`/emil:choreograph`), une entrée par conteneur. |

**Vérifié et sans problème :** aucun `transition: all`, aucun `scale(0)`, aucun `@keyframes` (donc tout est interruptible), animations limitées à `transform` et `opacity`, aucune action clavier animée de façon gênante.

### 4.5 Où le mouvement manque (`/emil:find-animation-opportunities`)

Quatre opportunités ont passé les quatre critères (fréquence, but, vitesse, fonction). La liste est volontairement courte.

| # | Lieu | Aujourd'hui | But | Fréquence | Mouvement proposé |
|---|---|---|---|---|---|
| 1 | Visionneuse (`styles.css:357`, `main.js:99,105`) | Apparition et fermeture instantanées (`display:none`) | Éviter un changement brutal | Occasionnel | Fond en fondu 200 ms, image de `scale(.96)` à 1, `var(--ease-out)` ; fermeture 150 ms. Le geste de glisser relève de `/emil:gestures` (Phase 4). |
| 2 | FAQ (`admission.html:52`, `styles.css:320-327`) | `<details>` qui s'ouvre d'un coup, « + » remplacé par « – » | Indiquer un changement d'état | Occasionnel | Hauteur et opacité 220 ms `var(--ease-out)` (`::details-content`, avec repli instantané), « + » en rotation 180 ms. |
| 3 | Formulaire (`main.js:149,161`) | Erreurs instantanées, aucun état après envoi | Retour d'information | Occasionnel | Erreur : opacité + `translateY(-4px)` en 150 ms. Bouton : état « Ouverture de WhatsApp… » puis « Message prêt ». |
| 4 | Héros (première visite) | Aucune entrée | Moment rare, budget de plaisir | Rare | Badge, sous-titre et boutons seulement, **pas le `h1` ni l'image** (ce sont les candidats LCP), stagger 40-60 ms, 400 ms. |

**Candidats écartés :**
- **Transitions de page (View Transitions)** : navigation principale, ralentit l'affichage sur Android d'entrée de gamme. Écarté (fréquence et vitesse).
- **Compteurs animés sur le bandeau 2014 / 8 engins / 3 mois / 72 h** : ce sont des données que le visiteur lit et compare. Écarté (fonction).
- **Barre d'action qui se masque au défilement** : c'est l'action de conversion principale, elle doit rester accessible. Écarté (fonction).
- **Parallaxe sur le héros ou les photos** : décoratif et coûteux sur Android d'entrée de gamme. Écarté (fonction et performance).
- **Tarifs et tableaux** : informations que l'on compare, elles ne bougent pas. Écarté (fonction).

Verdict : le site a besoin de **peu** de mouvement. L'essentiel du gain vient de la **correction** de l'existant (D-01 à D-03), pas d'ajouts. L'ajout le plus rentable est le retour d'appui sur la barre d'action (D-04).

## 5. Système de design : recommandation et confrontation

Recherche `--design-system` sur la base de 194 palettes et 74 appariements. Fichier complet : `_audit/design-system-reco.md`.

**Première requête rejetée.** « formation professionnelle BTP mines Afrique de l'Ouest » a renvoyé *Claymorphism* avec *Baloo 2 / Comic Neue* (« jeux éducatifs pour enfants »). Inadapté à une formation d'adultes aux métiers des mines. Conformément à la règle du skill, j'ai réessayé avec une requête plus étroite (« heavy equipment construction industrial safety professional »).

**Résultat retenu :** *Minimalism & Swiss Style*, schéma *Hero-Centric*, palette « gris industriel + orange de sécurité », mouvement 3/10, densité 4/10.

| Dimension | Recommandation du skill | Existant | Décision proposée |
|---|---|---|---|
| Style | Minimalisme / Swiss : grille, blanc, contraste fort, ombres nettes | Cartes arrondies, ombres douces, contraste fort | **Garder.** Aller vers plus de rigueur de grille et moins d'ombre. |
| Palette | Gris `#64748B` + orange `#EA580C` | Marine `#1b1f5e` + jaune `#f5a623` + rouge, issus du logo | **Garder.** La logique « couleur de sécurité sur base sombre » est la même. Le marine sur jaune fait 7,38:1, largement au-dessus du seuil. Ne pas adopter le gris. |
| Typographie | Inter + Playfair Display (« luxe éditorial ») | Barlow Condensed + Barlow | **Garder.** Ce couple figure dans la base du skill (famille « sport, énergique, condensé, action »), ce qui valide son ton. L'appariement recommandé par la requête (luxe éditorial) ne convient pas au secteur. |
| Schéma | Héros dominant + bandeau d'une proposition de valeur + preuve + CTA | Identique, avec bandeau de chiffres | **Garder.** |
| Preuve sociale | Section « preuve ou logos » | **Absente** | Contenu à fournir par l'IFPQA (voir section 6). |
| Mouvement | 3/10, `power1.out`, 300-400 ms | 600 ms en `ease` | Aligner sur 3/10. |
| Jetons | Primaire, accent, texte sur accent, muet, bordure, anneau | Variables brutes, pas d'anneau, pas de jetons de mouvement | Formaliser en Phase 2. |

## 6. Contenu à valider par l'IFPQA (hors périmètre, non modifié)

- Monnaie : « F » partout. Faut-il « F CFA » ou « FCFA » pour lever toute ambiguïté ?
- **Preuve sociale absente** : témoignages, entreprises partenaires, taux d'insertion, nombre d'apprenants formés. À fournir ; rien ne sera inventé.
- Plan d'accès / carte, et adresse physique (seule une boîte postale figure sur le site).
- Date de la prochaine session, ou une phrase générique assumée.
- Trois numéros de téléphone et deux numéros WhatsApp sont publiés : lesquels sont prioritaires ? (conditionne M-01.)
- Tarifs et conditions d'admission, déjà signalés « à confirmer » dans le README.
- Mentions « maquette non validée », `noindex` et mention HABEK : conservés.

## 7. Ce que je n'ai pas pu vérifier

- Aucun test sur appareil réel ni avec un lecteur d'écran (VoiceOver, TalkBack) : à faire avant mise en ligne.
- Le ressenti du mouvement (courbes, durées) ne se juge pas dans le code : chaque réglage fera l'objet d'une vérification visuelle à la Phase 4.
- Les mesures de LCP sont simulées (Chromium sur un réseau émulé), pas relevées sur le terrain au Burkina Faso.
- Pas d'audit de contenu rédactionnel ni de référencement au-delà des métadonnées.

## 8. Feu vert demandé : quels constats retenir ?

Ma recommandation (impact élevé, effort faible, risque faible) :

**À retenir en priorité (Phase 2 et 3) :** A-01, A-02, A-03, R-01, R-02, M-03, D-01, D-02, D-03, D-04, T-01, T-02, T-03, P-01.
**À retenir ensuite :** A-04, A-05, A-06, A-07, M-02, M-04, D-05, D-07, D-08.
**À votre choix (subjectif ou effort plus élevé) :** M-01 (Contact), M-05 (tableaux), M-06 (rythme), D-09, D-10, les quatre ajouts de mouvement (section 4.5).
**Question de calendrier :** P-01 (polices auto-hébergées) est la cause unique du CLS. Je suggère de le faire en Phase 2 plutôt qu'en Phase 5.

Pour M-01, M-06 et R-02, je vous proposerai **deux options visuelles côte à côte** avant d'appliquer quoi que ce soit.
