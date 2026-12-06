# Dossier d'audit

- `avant/` : état de référence (Phase 0) : captures pleine page des 6 pages à 390, 768 et 1440 px, et `metrics.json`.
- `apres/` : même protocole après les phases 2 à 5.
- `options/` : comparaisons côte à côte des choix subjectifs (R-02, M-01, M-06).
- `AUDIT.md` : audit initial ; `RAPPORT.md` : rapport final.
- Méthode : Chromium (Playwright), cache désactivé.
  - `libre` : sans bridage, mesuré après défilement complet de la page (les images différées sont donc comptées dans le poids).
  - `lent` : CPU ×4, ~1,6 Mb/s, 150 ms de latence, chargement initial seulement, médiane de 3 passages.
- `kb` = octets transférés ; `lcp` en ms ; `cls` sans unité.
