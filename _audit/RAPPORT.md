# Rapport final : améliorations du site IFPQA

Branche `claude/ameliorations-ifp`, un commit par phase. Rien n'a été poussé.
Source de vérité inchangée : `src/` et `assets/`, pages régénérées par `python build.py`.
Mise à jour : IFPQA a validé le site ; les mentions de maquette et le `noindex` sont retirés (voir §8).

## 1. En bref

- **Robustesse** : sans JavaScript, tout le contenu est visible. Avant, 34 blocs restaient invisibles.
- **Accessibilité (WCAG 2.2 AA)** :
  - contrastes corrigés (vert WhatsApp, rouge des sur-titres, anneau de focus) ;
  - le focus reste dans la visionneuse et dans le menu ;
  - erreurs du formulaire reliées aux champs ;
  - mouvement réduit respecté partout (fondus conservés, déplacements supprimés).
- **Stabilité** : CLS de 0,03 à 0,11 avant ; ≤ 0,001 partout après, sauf Admission à 390 px (0,028, voir §5).
- **Mobile** : premier écran complet dès 360×640, aucun flash au tap, survols réservés à la souris, gestion de l'encoche, balayage de la visionneuse qui suit le doigt.
- **Clarté** : page Contact organisée autour de WhatsApp, plan d'accès chargé à la demande, confirmation après l'envoi du formulaire.
- **Sobriété** : l'apparition au défilement est supprimée ; le mouvement restant a chacun une fonction.

## 2. Ce qui a changé, phase par phase

| Commit | Phase | Contenu |
|---|---|---|
| `f309203` | 0 | Référence : captures et mesures (`_audit/avant/`) |
| `9c2baa3` | 1 | Audit (`_audit/AUDIT.md`), lecture seule |
| `439345a` | — | Fins de ligne normalisées (LF), sans changement de contenu |
| `6b8036e` | 2 | Jetons de design (3 couches), contrastes, focus, polices auto-hébergées avec repli ajusté, gabarit (canonical, og, twitter) |
| `ab08ee1` | — | Corrections de texte demandées par IFPQA, plan d'accès |
| `866e2df` | 3 | Composants et pages (R-01, R-02, M-01 à M-04, M-06, A-04 à A-06) |
| `de14f6e` | 4 | Mouvement : corrections D-01 à D-10 et ajouts retenus |
| *ce commit* | 5 | Contrôle qualité (cas extrêmes, décalages, retrait des animations superflues), captures `apres/`, ce rapport |

### Choix subjectifs (options côte à côte dans `_audit/options/`)

| Sujet | Option retenue | Pourquoi |
|---|---|---|
| R-02 Premier écran mobile | A : un seul bouton (« Voir les formations »), WhatsApp porté par la barre d'action | Deux boutons côte à côte rendent les libellés illisibles sur deux lignes, et WhatsApp apparaît alors deux fois |
| M-01 Page Contact | A : WhatsApp principal, puis groupes Téléphones / E-mail et Facebook / Adresse | Une action principale claire, et les 5 numéros se lisent comme une liste |
| M-06 Rythme sur ordinateur | A : titre et introduction en deux colonnes | Casse la répétition titre-texte-grille sans toucher au contenu ; l'option centrée allonge chaque section |

## 3. Mesures avant / après

Profil lent : CPU ×4, ~1,6 Mb/s, 150 ms de latence, cache désactivé, médiane de 3 passages. Fichiers : `avant/metrics.json`, `apres/metrics.json`.

| Page | Largeur | LCP (ms) | CLS | Poids (Ko) | Requêtes |
|---|---|---|---|---|---|
| index | 390 | 1164 → 1152 | 0.0542 → 0.0002 | 642 → 655 | 16 → 15 |
| index | 768 | 1276 → 1168 | 0.108 → 0.0008 | 642 → 655 | 16 → 15 |
| index | 1440 | 3344 → 2740 | 0.0535 → 0.0007 | 705 → 823 | 16 → 17 |
| formations | 390 | 1048 → 1112 | 0.0331 → 0 | 466 → 478 | 13 → 12 |
| formations | 768 | 2244 → 2180 | 0.0541 → 0 | 466 → 478 | 13 → 12 |
| formations | 1440 | 2856 → 2432 | 0.0078 → 0.0002 | 631 → 643 | 15 → 14 |
| admission | 390 | 1008 → 1124 | 0.0916 → 0.0275 | 271 → 284 | 11 → 10 |
| admission | 768 | 1020 → 1084 | 0.0718 → 0.0006 | 271 → 284 | 11 → 10 |
| admission | 1440 | 2292 → 2364 | 0.0096 → 0.0004 | 387 → 399 | 12 → 11 |
| institut | 390 | 1564 → 1352 | 0.0286 → 0 | 411 → 423 | 13 → 12 |
| institut | 768 | 1652 → 1368 | 0.0037 → 0 | 411 → 423 | 13 → 12 |
| institut | 1440 | 3116 → 3172 | 0.0198 → 0.0002 | 544 → 556 | 14 → 13 |
| galerie | 390 | 1052 → 1136 | 0.0351 → 0 | 591 → 604 | 26 → 25 |
| galerie | 768 | 1100 → 1108 | 0.0779 → 0.0002 | 710 → 723 | 32 → 31 |
| galerie | 1440 | 3384 → 2816 | 0.0127 → 0.0004 | 806 → 819 | 33 → 32 |
| contact | 390 | 1236 → 1172 | 0.0348 → 0 | 302 → 315 | 12 → 11 |
| contact | 768 | 1340 → 1188 | 0.0332 → 0 | 302 → 315 | 12 → 11 |
| contact | 1440 | 2192 → 2248 | 0.0163 → 0.0002 | 366 → 379 | 12 → 11 |

**Lecture honnête du tableau :**
- **Poids.** Le chiffre « avant » sous-estime le poids réel : les polices Google, servies depuis un autre domaine, ne sont pas comptées (taille de transfert non exposée). À périmètre égal, les polices pèsent autant ; l'ajout net est le CSS et le JS (+17 Ko bruts, environ +4 Ko compressés). Il y a une requête de moins par page, et plus aucun domaine tiers.
- **LCP sur le serveur de test (sans compression).** Il s'améliore à 1440 px et sur Accueil, Institut et Contact. Il recule de 60 à 120 ms à 390 px sur Formations, Admission et Galerie, parce que la feuille de style, plus lourde, est envoyée sans compression.
- **LCP avec compression gzip,** comme chez tout hébergeur. À 390 px, la version actuelle est plus rapide sur 5 pages sur 6 : Formations 1528 → 1336, Galerie 1644 → 1336, Contact 1640 → 1460, Institut 1764 → 1500. L'accueil passe de 644 à 688 ms, dans le bruit de mesure. Le premier affichage reste dans une marge de ±80 ms.
- **Régression trouvée et corrigée en Phase 5.** L'entrée animée du paragraphe du héros retardait le LCP de l'accueil, car ce paragraphe est le plus grand élément du premier écran. Il ne bouge plus ; seuls le badge et les boutons entrent.

## 4. Écarté ou non fait, et pourquoi

- **M-05 (tarifs en cartes sur mobile).** Mesuré : les tableaux ne débordent pas, même à 320 px (3 colonnes, 2 lignes). Les transformer allongerait la page sans gain.
- **Apparition au défilement.** Supprimée en Phase 5 (`/emil:remove-animations`) : décorative, rejouée sur chaque section, elle retenait le contenu pendant un défilement rapide. Ce retrait règle aussi R-01 et M-03 à la source.
- **Zoom des photos de la galerie au survol.** Supprimé, purement décoratif.
- **P-03 (réexporter les images 1400 px moins lourdes).** Non fait : recompresser des WebP déjà compressés dégrade les photos, et la consigne demande de garder leur ton. À faire à partir des originaux, avec les nouvelles photos de la galerie (voir §6).
- **Gardés par choix** :
  - retour d'appui sur les éléments tactiles (retour d'information) ;
  - visionneuse (évite un changement brutal) ;
  - FAQ (indique le changement d'état) ;
  - erreurs du formulaire (retour d'information) ;
  - points du carrousel (position) ;
  - menu (provenance) ;
  - entrée du héros, une fois par session (moment rare).

## 5. Résidus connus

- **Admission à 390 px, CLS 0,028.** À l'arrivée de Barlow, une ligne de la liste des conditions (« … permis de conduire de catégorie C, D ou E ») se recoupe différemment. C'est sous le seuil de 0,1 ; aller plus loin demanderait de retoucher les métriques de repli au risque de dégrader les autres pages.
- **Non vérifiable ici, à tester sur un vrai téléphone (Android d'entrée de gamme et iPhone)** :
  - sensation du balayage de la visionneuse ;
  - absence de survol collé ;
  - encoche ;
  - zoom des champs sur iOS (texte à 16 px, donc non attendu).
- **Lecteurs d'écran.** Structure et attributs vérifiés par le code (rôles, `inert`, `aria-describedby`), mais pas avec VoiceOver ni TalkBack.

## 6. À valider par IFPQA (rien de ceci n'a été écrit dans le site sans accord)

1. **« Deux engins ou plus ».** Corrigé là où la formulation demandée apparaissait : Accueil (section engins) et page Formations (introduction, même phrase). D'autres passages disent encore « un ou deux engins » :
   - Accueil, carte « Conduite d'engins lourds » : « Un ou deux engins au choix » ;
   - Admission, étape « Choisissez votre formule » : « un ou deux engins » ;
   - Admission, FAQ : « que vous choisissiez un engin ou deux engins » ;
   - tableaux de tarifs : ligne « Deux engins ».

   Faut-il les aligner, et quel est le tarif au-delà de deux engins ?
2. **Libellé du plan d'accès.** « Patte d'Oie, Ouagadougou » vient de la fiche Google du lien fourni ; le code 8FGW+VP3 a été vérifié.
3. **Numéro à remplacer.** Lequel, et par quel numéro ? En attente.
4. **Phrase « … et sur le terrain ».** Aucune phrase ne correspond exactement. Candidates :
   - Accueil : « ils montent dans les cabines et apprennent sur le terrain » ;
   - Accueil (héros) : « une formation théorique et pratique, sur de vrais engins » ;
   - Institut : « Les apprenants s'exercent sur de vrais engins, sur un terrain dédié ».
5. **Nouvelles photos de la galerie.** En attente. Prévoir 3 tailles WebP (400, 800, 1400 px) dans `assets/img/` et une entrée par photo dans `src/pages/galerie.html` (catégorie `data-cat`). La galerie affiche « Aucune photo dans cette catégorie pour le moment » si un filtre est vide.
6. **Textes d'interface ajoutés** (microcopie, pas de contenu factuel) :
   - Contact :
     - « Téléphone et WhatsApp », « E-mail et Facebook », « Adresse » ;
     - « Voir le plan d'accès » ;
     - « Venir à l'institut » ;
     - « La carte Google Maps ne se charge que si vous la demandez » ;
     - « Afficher la carte », « Itinéraire dans Google Maps ».
   - Formulaire :
     - « Indiquez votre nom et prénom. » ;
     - « Indiquez un numéro de téléphone (8 chiffres au moins). » ;
     - « Choisissez une formation dans la liste. » ;
     - « Ouverture de WhatsApp… » ;
     - « Message prêt dans WhatsApp… Ouvrir le message ».
   - Galerie : titre masqué « Photos par thème ».
7. **Le formulaire refuse désormais un numéro de moins de 8 chiffres.** À confirmer pour les numéros étrangers.
8. **Points relevés à l'audit (§6 de `AUDIT.md`) et non traités** : preuves sociales abandonnées à la demande d'IFPQA.

## 7. Mise en ligne

- `python build.py` régénère les pages et `assets/css/styles.min.css`. Les pages chargent cette version minifiée ; on ne modifie que `styles.css`.
- Avec l'adresse définitive, `IFPQA_SITE_URL=https://… python build.py` ajoute canonical, og:url et une og:image absolue.
- Avant l'ouverture : retirer `noindex` et la mention HABEK (liste dans le README), et activer la compression gzip ou brotli chez l'hébergeur.

## 8. Mise à jour après validation par IFPQA

- **Version finale** : plus de « maquette » ni de « non validée par IFPQA ».
  - Pied de page : « Site réalisé par HABEK ».
  - `noindex` retiré.
  - README réécrit pour la mise en ligne.
  - Les tournures de source tierce sont réécrites (« tarifs communiqués par IFPQA », « À confirmer auprès de l’institut », « IFPQA indique que… », « Photos publiées par IFPQA… »).
- **Deux engins ou plus**, aligné partout :
  - carte de l’accueil, étape et FAQ d’Admission ;
  - nouvelle ligne « Plus de deux engins · 3 mois : Sur demande » dans les 4 blocs de tarifs (accueil, Formations) ;
  - mention « au-delà de deux engins, prix sur demande » dans les notes et la FAQ des tarifs.
- **Phrase du héros** : « une formation théorique et pratique, en classe et sur de vrais engins ».
- **Textes d’interface** (§6, point 6) : validés.
- **Numéro remplacé** : le +226 74 96 58 58 est retiré partout.
  - Boutons « Appeler » (barre d’action, menu mobile, Formations, Admission) : +226 70 81 88 50.
  - Pied de page : +226 70 81 88 50 et +226 07 85 01 01 à sa place.
  - Page Contact : la ligne du 74 est supprimée (les deux numéros y figuraient déjà).
  - Données structurées : 25 37 11 22, 70 81 88 50, 07 85 01 01.
- **Galerie** : 13 nouvelles photos (41 au total), en 3 tailles plafonnées à la taille d’origine (1080 px au plus), métadonnées retirées.
  - Écartées : 2 photos déjà présentes à l’identique, et une seconde prise de la photo du héros.
  - À vérifier par IFPQA : les 6 photos de levage (grue, élingues) sont classées « En entreprise ».
- **Galerie, second envoi** : 14 photos de plus (55 au total) ; 2 écartées car déjà présentes.
  - 7 photos en salle de cours, sous un nouveau filtre « En classe » (texte d’interface ajouté).
  - 3 photos d’apprenantes en cabine et 4 photos de chargeuse, sous « Conduite d’engins ».
- **Retours après partage de l’aperçu** :
  - Mécanique des engins de mines : coût passé de 1 200 000 F à **975 000 F** (carte de l’accueil, page Formations).
  - Nouvelle section « Ils nous ont fait confiance » (`src/partials/references.html`, insérée par `{{references}}`) sur l’accueil et L’institut : les 18 entreprises et institutions communiquées par IFPQA, en liste de noms (pas de logos).
- **Parc d’engins illustré** : 9 illustrations vectorielles au même style, aux couleurs de la marque (`src/partials/engins.html`, insérées par `{{engins}}` sur l’accueil et Formations).
  - Formations : grille « Le parc d’engins » (pelle hydraulique, chargeur, dumper articulé, tractopelle, bulldozer, Manitou, niveleuse, grue mobile, chariot élévateur).
  - Accueil : chaque engin des deux formules a sa petite illustration.
  - Les photos du catalogue envoyé (Manitou, Toyota, CAT, Volvo, Case, XCMG) sont des visuels de fabricants, protégés : non utilisées.
  - Chariot élévateur (précisé par IFPQA) : formation d’une semaine à 350 000 F. Ajouté à la page Formations (durée et tableau de tarif) et à l’accueil (bloc dédié sous les deux formules).
- **Retours de M. Zongo (8 décembre)** :
  - Le +226 07 85 01 01 n’est pas un numéro WhatsApp : icône téléphone et lien d’appel (page Contact, pied de page). Le bloc Contact s’intitule désormais « Téléphone ».
  - IFPQA est uniquement à Ouagadougou : « Zones desservies : Ouaga 2000 · Bobo-Dioulasso » devient « Implantation : Ouaga 2000, Ouagadougou » ; Bobo-Dioulasso retiré des données structurées.
  - Le permis n’est pas obligatoire pour suivre la formation en conduite d’engins ; il est nécessaire pour postuler à un recrutement (conditions et FAQ d’Admission, note de Formations, description de la page).
  - « Frais d’inscription et de prise en charge » devient « Frais d’inscription » (Admission, Formations).
