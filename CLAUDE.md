@AGENTS.md

## Règle de publication App Store (appli, branche `mobile`)

Avant chaque nouvelle publication de l'appli sur l'App Store, monte d'abord le
numéro de `version` dans `app.json` de la branche `mobile` (1.0.0 → 1.0.1 …).
Ne renvoie jamais à Apple un build dont la version est déjà en vente ou déjà
envoyée. `npm run check-version` le vérifie sur la branche `mobile`.
