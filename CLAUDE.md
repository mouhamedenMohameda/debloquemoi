@AGENTS.md

## Règle de publication App Store (à ne jamais oublier)

Avant chaque nouvelle publication sur l'App Store, monte d'abord le numéro de
`version` dans `app.json` (1.0.0 → 1.0.1 → 1.0.2 …). Ne renvoie jamais à Apple
un build dont la version est déjà en vente ou déjà envoyée : Apple le refuse et
le build est perdu. Le numéro de build, lui, monte tout seul (`autoIncrement`
dans `eas.json`).

- Vérifie avant le build : `npm run check-version`.
- Le build iOS production s'arrête de lui-même si la version n'a pas monté
  (`eas-build-pre-install` → `scripts/check-store-version.mjs`).
- Une mise à jour OTA (`eas update`) garde la même version : elle ne passe pas
  par Apple, mais elle ne sert que pour du JS, jamais pour un module natif.
