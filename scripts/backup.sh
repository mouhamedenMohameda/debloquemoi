#!/usr/bin/env bash
# Snapshot de la DB SQLite de auth-api + .env.local de Débloque-moi.
#
# La base de données du système (users, wallet, crédits) est gérée par
# auth-api et se trouve dans /opt/auth-api/data/auth-api.db.
# Ce script en fait un backup atomique (sqlite3 .backup) avant chaque deploy.
#
# - Conserve les 30 derniers backups (auto-rotation).
# - Code de sortie non-zéro si la DB est introuvable ou si l'intégrité KO,
#   ce qui bloque le deploy (set -euo pipefail dans deploy.sh).
#
# Usage :
#   bash /opt/debloquemoi/scripts/backup.sh
#   bash /opt/debloquemoi/scripts/backup.sh /tmp/my-custom-dest.db   # dest custom

set -euo pipefail

# La DB est celle de auth-api (même serveur, partagée entre les deux services)
DB="${DEBLOQUEMOI_DB:-/opt/auth-api/data/auth-api.db}"
BACKUP_DIR="${DEBLOQUEMOI_BACKUP_DIR:-/opt/debloquemoi/.backups}"
ENV_FILE="${DEBLOQUEMOI_ENV:-/opt/debloquemoi/.env.local}"
KEEP="${DEBLOQUEMOI_BACKUPS_KEEP:-30}"

if [ ! -f "$DB" ]; then
  echo "[backup] ERREUR : DB introuvable à $DB" >&2
  exit 1
fi

mkdir -p "$BACKUP_DIR"
TS=$(date +%Y%m%d-%H%M%S)
DB_DEST="${1:-$BACKUP_DIR/debloquemoi-$TS.db}"

# ── Backup atomique via SQLite ──────────────────────────────────────────────
# .backup acquiert le bon lock SQLite et copie même si WAL est en cours.
sqlite3 "$DB" ".backup '$DB_DEST'"

# ── Vérification d'intégrité ────────────────────────────────────────────────
if ! sqlite3 "$DB_DEST" "PRAGMA integrity_check;" | grep -q '^ok$'; then
  echo "[backup] ERREUR : intégrité du backup KO ($DB_DEST)" >&2
  rm -f -- "$DB_DEST"
  exit 2
fi

chmod 600 "$DB_DEST"

# ── Snapshot du .env.local ──────────────────────────────────────────────────
if [ -f "$ENV_FILE" ]; then
  ENV_DEST="$BACKUP_DIR/env-$TS.txt"
  cp -p "$ENV_FILE" "$ENV_DEST"
  chmod 600 "$ENV_DEST"
  echo "[backup] .env.local → $ENV_DEST"
fi

# ── Banque du bac blanc du jour (chapitres et questions modifiés dans l'admin) ─
BAC_BLANC_DIR_CONF=""
if [ -f "$ENV_FILE" ]; then
  BAC_BLANC_DIR_CONF=$(grep -E '^BAC_BLANC_DIR=' "$ENV_FILE" | tail -n 1 | cut -d= -f2- | tr -d '"' || true)
fi
BAC_BLANC_DIR="${BAC_BLANC_DIR_CONF:-/opt/debloquemoi-data/bac-blanc}"
if [ -d "$BAC_BLANC_DIR" ]; then
  BB_DEST="$BACKUP_DIR/bac-blanc-$TS.tar.gz"
  tar -czf "$BB_DEST" -C "$BAC_BLANC_DIR" .
  chmod 600 "$BB_DEST"
  echo "[backup] banque bac blanc → $BB_DEST"
fi

# ── Progression des élèves au bac blanc (une fiche par compte) ──────────────
BAC_BLANC_PROGRES_CONF=""
if [ -f "$ENV_FILE" ]; then
  BAC_BLANC_PROGRES_CONF=$(grep -E '^BAC_BLANC_PROGRES_DIR=' "$ENV_FILE" | tail -n 1 | cut -d= -f2- | tr -d '"' || true)
fi
BAC_BLANC_PROGRES_DIR="${BAC_BLANC_PROGRES_CONF:-/opt/debloquemoi-data/bac-blanc-progres}"
if [ -d "$BAC_BLANC_PROGRES_DIR" ]; then
  BP_DEST="$BACKUP_DIR/bac-blanc-progres-$TS.tar.gz"
  tar -czf "$BP_DEST" -C "$BAC_BLANC_PROGRES_DIR" .
  chmod 600 "$BP_DEST"
  echo "[backup] progression bac blanc → $BP_DEST"
fi

# ── PDF publiés depuis /admin/bibliotheque (cours, olympiades, annales) ─────
# Plus lourds que le reste : on en garde moins de copies (DEBLOQUEMOI_BIBLIO_KEEP).
BIBLIO_CONF=""
if [ -f "$ENV_FILE" ]; then
  BIBLIO_CONF=$(grep -E '^BIBLIOTHEQUE_DIR=' "$ENV_FILE" | tail -n 1 | cut -d= -f2- | tr -d '"' || true)
fi
BIBLIO_DIR="${BIBLIO_CONF:-/opt/debloquemoi-data/bibliotheque}"
BIBLIO_KEEP="${DEBLOQUEMOI_BIBLIO_KEEP:-7}"
if [ -d "$BIBLIO_DIR" ]; then
  BI_DEST="$BACKUP_DIR/bibliotheque-$TS.tar.gz"
  # envois/ : morceaux d'envois en cours, inutiles à garder.
  tar -czf "$BI_DEST" --exclude='./envois' -C "$BIBLIO_DIR" .
  chmod 600 "$BI_DEST"
  echo "[backup] bibliothèque (PDF de l'admin) → $BI_DEST ($(du -h "$BI_DEST" | cut -f1))"
fi

# Vidéos par notion (/admin/videos) : catalogue.json toujours ; les fichiers
# vidéo seulement s'ils sont gardés sur le serveur (sans stockage objet).
VIDEOS_CONF=""
if [ -f "$ENV_FILE" ]; then
  VIDEOS_CONF=$(grep -E '^VIDEOS_DIR=' "$ENV_FILE" | tail -n 1 | cut -d= -f2- | tr -d '"' || true)
fi
VIDEOS_DIR_SAUV="${VIDEOS_CONF:-/opt/debloquemoi-data/videos}"
if [ -d "$VIDEOS_DIR_SAUV" ]; then
  VI_DEST="$BACKUP_DIR/videos-$TS.tar.gz"
  tar -czf "$VI_DEST" --exclude='./envois' -C "$VIDEOS_DIR_SAUV" .
  chmod 600 "$VI_DEST"
  echo "[backup] vidéos (catalogue et fichiers gardés sur le serveur) → $VI_DEST ($(du -h "$VI_DEST" | cut -f1))"
fi

# ── Rotation : garde les N plus récents ────────────────────────────────────
# « || true » : sans aucune copie d'un type (vidéos jamais sauvegardées, par
# exemple), ls échoue et, avec pipefail, arrêterait tout le déploiement.
ls -1t "$BACKUP_DIR"/debloquemoi-*.db  2>/dev/null | tail -n +$((KEEP + 1)) | xargs -r rm -- || true
ls -1t "$BACKUP_DIR"/env-*.txt         2>/dev/null | tail -n +$((KEEP + 1)) | xargs -r rm -- || true
ls -1t "$BACKUP_DIR"/bac-blanc-[0-9]*.tar.gz 2>/dev/null | tail -n +$((KEEP + 1)) | xargs -r rm -- || true
ls -1t "$BACKUP_DIR"/bac-blanc-progres-*.tar.gz 2>/dev/null | tail -n +$((KEEP + 1)) | xargs -r rm -- || true
ls -1t "$BACKUP_DIR"/bibliotheque-*.tar.gz 2>/dev/null | tail -n +$((BIBLIO_KEEP + 1)) | xargs -r rm -- || true
ls -1t "$BACKUP_DIR"/videos-*.tar.gz 2>/dev/null | tail -n +$((BIBLIO_KEEP + 1)) | xargs -r rm -- || true

SIZE=$(du -h "$DB_DEST" | cut -f1)
COUNT=$(ls -1 "$BACKUP_DIR"/debloquemoi-*.db 2>/dev/null | wc -l | tr -d ' ')
echo "[backup] OK $DB_DEST ($SIZE) — $COUNT backups conservés"
