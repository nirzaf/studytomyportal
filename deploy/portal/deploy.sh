#!/usr/bin/env bash
# Studytomy Portal production deploy, run on the server by the
# "Deploy Portal" and "Roll back Portal" GitHub workflows.
#
# It expects the standard Studytomy Portal / LearnHouse CLI layout: a Docker
# Compose install directory with docker-compose.yml (or compose.yaml) and .env,
# whose application service (default "learnhouse-app") runs the combined image
# built from the repository's root Dockerfile.
#
# The image is switched through the Compose override file next to the base file
# (docker-compose.override.yml), which plain `docker compose` and the
# LearnHouse CLI both pick up. The script refuses to touch an override file it
# did not write.
#
#   deploy.sh deploy   --dir DIR --image REF --revision SHA [--service NAME]
#   deploy.sh rollback --dir DIR [--service NAME]
#
# deploy reads a registry token for ghcr.io on stdin (used only for the pull,
# with a throwaway Docker config) and reads approved-migrations.txt and
# migration_guard.py from the directory this script is in.
#
# Order for deploy: preflight -> pull -> migration guard -> database backup ->
# switch -> health check -> automatic image rollback if unhealthy.
# Nothing is changed on the server before the guard and the backup succeed.

set -Eeuo pipefail
umask 077

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
MARKER='# managed-by: studytomy-deploy (deploy/portal/deploy.sh)'
HEALTH_TIMEOUT_SECONDS=${STUDYTOMY_HEALTH_TIMEOUT_SECONDS:-600}
# Client used to back up an external (non-Compose) database. Same image and
# digest as the CI PostgreSQL job, so pg_dump matches the PostgreSQL 19 server.
PG_CLIENT_IMAGE='pgvector/pgvector:0.8.7-pg19@sha256:89879f41d564f67b0c1462a491d16fcbc6de39ac10db17e7a4bba2138a5e0ba5'

log() { printf '[deploy] %s\n' "$*"; }
fail() { printf '::error::%s\n' "$*" >&2; exit 1; }

MODE=${1:-}
[ -n "$MODE" ] || fail "usage: deploy.sh deploy|rollback --dir DIR [...]"
shift

DIR='' IMAGE='' REVISION='' SERVICE='learnhouse-app' EXPECTED_REVISION='' EXPECTED_IDENTITY=''
while [ $# -gt 0 ]; do
  case "$1" in
    --dir) DIR=$2; shift 2 ;;
    --image) IMAGE=$2; shift 2 ;;
    --revision) REVISION=$2; shift 2 ;;
    --service) SERVICE=$2; shift 2 ;;
    --expected-revision) EXPECTED_REVISION=$2; shift 2 ;;
    --expected-identity) EXPECTED_IDENTITY=$2; shift 2 ;;
    *) fail "unknown argument: $1" ;;
  esac
done

[ -n "$DIR" ] || fail "--dir is required"
[[ "$SERVICE" =~ ^[A-Za-z0-9_.-]+$ ]] || fail "invalid service name"
case "$MODE" in
  deploy)
    [[ "$IMAGE" =~ ^ghcr\.io/[a-z0-9._/-]+@sha256:[0-9a-f]{64}$ ]] || fail "--image must be a ghcr.io digest reference"
    [[ "$REVISION" =~ ^[0-9a-f]{40}$ ]] || fail "--revision must be a full commit SHA"
    if [ -n "$EXPECTED_REVISION" ]; then [[ "$EXPECTED_REVISION" =~ ^[0-9a-f]{40}$ ]] || fail "invalid expected current revision"; fi
    ;;
  rollback) ;;
  *) fail "unknown mode: $MODE" ;;
esac

# ── Preflight ────────────────────────────────────────────────────────────────
command -v docker >/dev/null || fail "docker is not installed on the server"
command -v flock >/dev/null || fail "flock (util-linux) is not installed on the server"
docker compose version >/dev/null 2>&1 || fail "the docker compose v2 plugin is not available"
[ -d "$DIR" ] || fail "deploy directory does not exist: $DIR"
cd "$DIR"

BASE=''
for candidate in docker-compose.yml docker-compose.yaml compose.yaml compose.yml; do
  if [ -f "$candidate" ]; then BASE=$candidate; break; fi
done
[ -n "$BASE" ] || fail "no docker-compose.yml or compose.yaml in $DIR"
[ -f .env ] || fail "no .env in $DIR"
OVERRIDE="${BASE%.*}.override.${BASE##*.}"

STATE=.studytomy-deploy
mkdir -p "$STATE" backups
chmod 700 "$STATE" backups

exec 9>"$STATE/lock"
flock -n 9 || fail "another deploy is running in $DIR"

if [ -f "$OVERRIDE" ] && ! grep -qxF "$MARKER" "$OVERRIDE"; then
  fail "$OVERRIDE exists and was not written by this script. Move its settings into $BASE first."
fi

compose() { docker compose "$@"; }
SERVICES=$(compose config --services) || fail "docker compose could not read $BASE"
grep -qxF "$SERVICE" <<<"$SERVICES" || fail "service '$SERVICE' is not in $BASE"

app_container() { compose ps -q "$SERVICE" | sed -n 1p; }

write_override() {
  # $1 = image reference
  local tmp
  tmp=$(mktemp "$STATE/override.XXXXXX")
  {
    printf '%s\n' "$MARKER"
    printf '# Image set by the Studytomy Portal deploy workflow. Do not edit by hand;\n'
    printf '# use the "Roll back Portal" workflow or deploy.sh rollback instead.\n'
    printf 'services:\n  %s:\n    image: %s\n' "$SERVICE" "$1"
  } >"$tmp"
  chmod 644 "$tmp"
  mv "$tmp" "$OVERRIDE"
}

restore_previous_override() {
  if [ -f "$STATE/override.previous" ]; then
    cp "$STATE/override.previous" "$OVERRIDE"
    chmod 644 "$OVERRIDE"
  else
    rm -f "$OVERRIDE"
  fi
}

wait_healthy() {
  local container status deadline=$((SECONDS + HEALTH_TIMEOUT_SECONDS))
  while [ "$SECONDS" -lt "$deadline" ]; do
    container=$(app_container)
    if [ -n "$container" ]; then
      status=$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$container" 2>/dev/null || echo unknown)
      case "$status" in
        healthy) return 0 ;;
        unhealthy|exited|dead) log "container status: $status"; return 1 ;;
      esac
    fi
    sleep 10
  done
  log "container did not become healthy within ${HEALTH_TIMEOUT_SECONDS}s"
  return 1
}

recreate_app() { compose up -d --no-deps --force-recreate "$SERVICE"; }

# ── Rollback mode ────────────────────────────────────────────────────────────
if [ "$MODE" = rollback ]; then
  [ -f "$STATE/override.previous" ] || [ -f "$STATE/had-no-override" ] \
    || fail "no recorded previous deploy in $DIR/$STATE; nothing to roll back to"
  log "restoring the image that ran before the last deploy"
  restore_previous_override
  recreate_app
  if wait_healthy; then
    log "rollback healthy"
    printf '%s rollback to previous image\n' "$(date -u +%FT%TZ)" >>"$STATE/history.log"
    exit 0
  fi
  log "the previous image did not become healthy."
  log "If the last deploy applied migrations, the older app refuses the newer Alembic head."
  log "See docs/studytomy/DEPLOYMENT.md (Rolling back) before restoring a backup."
  exit 1
fi

# ── Deploy mode ──────────────────────────────────────────────────────────────
[ -f "$SCRIPT_DIR/migration_guard.py" ] || fail "migration_guard.py missing next to deploy.sh"
[ -f "$SCRIPT_DIR/approved-migrations.txt" ] || fail "approved-migrations.txt missing next to deploy.sh"
APPROVED=$(sed -e 's/#.*//' "$SCRIPT_DIR/approved-migrations.txt" | tr -s '[:space:]' ' ' | sed -e 's/^ //' -e 's/ $//')

CURRENT=$(app_container)
[ -n "$CURRENT" ] || fail "service '$SERVICE' has no container. Start the existing install before deploying."
# The gate selects the real live release. Verify again under the server lock,
# before touching registry, database or running containers. Bootstrap images
# predating OCI labels require their exact independently attested image ID.
if [ -n "$EXPECTED_REVISION" ]; then
  actual_revision=$(docker inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$CURRENT")
  if [ "$actual_revision" != "$EXPECTED_REVISION" ]; then
    actual_image=$(docker inspect --format '{{.Image}}' "$CURRENT")
    actual_tag=$(docker inspect --format '{{.Config.Image}}' "$CURRENT")
    [[ "$EXPECTED_IDENTITY" =~ ^sha256:[0-9a-f]{64}$ && "$actual_image" = "$EXPECTED_IDENTITY" && "$actual_tag" = *"sha-$EXPECTED_REVISION" ]] \
      || fail "the live Portal revision changed after validation; nothing was deployed"
  fi
fi
wait_healthy || fail "current Portal must be healthy before deployment"
log "currently running image: $(docker inspect --format '{{.Config.Image}}' "$CURRENT")"

# 1. Pull the new image with a throwaway registry login.
TOKEN=$(cat)
[ -n "$TOKEN" ] || fail "no registry token on stdin"
PULL_CONFIG=$(mktemp -d)
trap 'rm -rf "$PULL_CONFIG"' EXIT
printf '%s' "$TOKEN" | docker --config "$PULL_CONFIG" login ghcr.io -u studytomy-deploy --password-stdin >/dev/null
unset TOKEN
docker --config "$PULL_CONFIG" pull --quiet "$IMAGE"
rm -rf "$PULL_CONFIG"

# 2. Migration guard, run in the new image against the production database.
GUARD_OVERRIDE=$(mktemp "$STATE/guard.XXXXXX")
printf 'services:\n  %s:\n    image: %s\n' "$SERVICE" "$IMAGE" >"$GUARD_OVERRIDE"
GUARD_FILES=(-f "$BASE")
[ -f "$OVERRIDE" ] && GUARD_FILES+=(-f "$OVERRIDE")
GUARD_FILES+=(-f "$GUARD_OVERRIDE")
log "checking pending migrations against the production database"
set +e
docker compose "${GUARD_FILES[@]}" run --rm --no-deps -T --entrypoint '' \
  -e STUDYTOMY_APPROVED_MIGRATIONS="$APPROVED" -e PYTHONDONTWRITEBYTECODE=1 \
  "$SERVICE" sh -c 'cd /app/api && exec uv run --no-sync python -' <"$SCRIPT_DIR/migration_guard.py" \
  | tee "$STATE/guard.log"
GUARD_STATUS=${PIPESTATUS[0]}
set -e
rm -f "$GUARD_OVERRIDE"
case "$GUARD_STATUS" in
  0) ;;
  3) fail "migration guard blocked this deploy. Nothing was changed on the server." ;;
  *) fail "migration guard failed (exit $GUARD_STATUS). Nothing was changed on the server." ;;
esac
DB_REVISION_BEFORE=$(sed -n 's/^guard\.current_heads=//p' "$STATE/guard.log")

# 3. Database backup.
STAMP=$(date -u +%Y%m%dT%H%M%SZ)
BACKUP="backups/pre-deploy-${STAMP}-${REVISION:0:12}.dump"
log "backing up the database to $DIR/$BACKUP"
if grep -qxF db <<<"$SERVICES" && [ -n "$(compose ps -q --status running db)" ]; then
  compose exec -T db sh -c 'exec pg_dump -U "${POSTGRES_USER:-learnhouse}" -d "${POSTGRES_DB:-learnhouse}" -Fc' >"$BACKUP"
  compose exec -T db pg_restore --list >/dev/null <"$BACKUP" || fail "backup $BACKUP could not be read back"
else
  # External database: dump with a matching client that shares the app
  # container's network, so it reaches the database the same way the app does.
  DB_URL=$(docker exec "$CURRENT" printenv LEARNHOUSE_SQL_CONNECTION_STRING || true)
  [ -n "$DB_URL" ] || fail "LEARNHOUSE_SQL_CONNECTION_STRING is not set in the running app container"
  DB_URL=$(printf '%s' "$DB_URL" | sed -E 's#^postgres(ql)?(\+[a-z0-9]+)?://#postgresql://#')
  PG_ENV=$(mktemp "$STATE/pgenv.XXXXXX")
  printf 'PGURL=%s\n' "$DB_URL" >"$PG_ENV"
  unset DB_URL
  docker run --rm -i --network "container:$CURRENT" --env-file "$PG_ENV" "$PG_CLIENT_IMAGE" \
    sh -c 'exec pg_dump --dbname="$PGURL" -Fc' >"$BACKUP" || { rm -f "$PG_ENV"; fail "pg_dump failed"; }
  rm -f "$PG_ENV"
  docker run --rm -i "$PG_CLIENT_IMAGE" pg_restore --list >/dev/null <"$BACKUP" \
    || fail "backup $BACKUP could not be read back"
fi
[ -s "$BACKUP" ] || fail "backup $BACKUP is empty"
log "backup written ($(du -h "$BACKUP" | cut -f1))"

# 4. Switch. Archive the exact healthy current image and rollback settings.
# Do not replace prior verified pointers on a failed candidate. Old images,
# database backups and recovery receipts are never automatically deleted here.
ROLLBACKS="$STATE/rollback-points"
mkdir -p "$ROLLBACKS"
chmod 700 "$ROLLBACKS"
current_image_id=$(docker inspect --format '{{.Image}}' "$CURRENT")
current_revision=$(docker inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$CURRENT")
if ! [[ "$current_revision" =~ ^[0-9a-f]{40}$ ]]; then
  current_revision=$EXPECTED_REVISION
fi
[[ "$current_revision" =~ ^[0-9a-f]{40}$ && "$current_image_id" =~ ^sha256:[0-9a-f]{64}$ ]] \
  || fail "cannot retain a verified current rollback image"
ATTEMPT=$(mktemp -d "$ROLLBACKS/${current_revision}-${current_image_id:7:16}.XXXXXX")
if [ -f "$OVERRIDE" ]; then cp "$OVERRIDE" "$ATTEMPT/override"; else : >"$ATTEMPT/had-no-override"; fi
printf '%s\n' "$current_revision" >"$ATTEMPT/revision"
printf '%s\n' "$current_image_id" >"$ATTEMPT/image-id"
printf '%s\n' "$BACKUP" >"$ATTEMPT/database-backup"
date -u +%FT%TZ >"$ATTEMPT/verified-at"
printf '%s\n' "$BACKUP" >"$STATE/last-backup"
write_override "$IMAGE"
log "starting $SERVICE on $IMAGE"
recreate_app

# 5. Health check, with automatic image rollback.
if wait_healthy && [ "$(docker inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$(app_container)")" = "$REVISION" ]; then
  # Roll the two verified pointer slots forward only after the candidate's
  # health and immutable revision are confirmed. Historical receipts remain.
  if [ -f "$STATE/override.previous" ]; then
    cp "$STATE/override.previous" "$STATE/override.previous2"
    rm -f "$STATE/had-no-override2"
  elif [ -f "$STATE/had-no-override" ]; then
    : >"$STATE/had-no-override2"
    rm -f "$STATE/override.previous2"
  fi
  if [ -f "$ATTEMPT/override" ]; then
    cp "$ATTEMPT/override" "$STATE/override.previous"
    rm -f "$STATE/had-no-override"
  else
    : >"$STATE/had-no-override"
    rm -f "$STATE/override.previous"
  fi
  printf '%s deployed %s %s backup=%s db_before=%s\n' "$(date -u +%FT%TZ)" "$REVISION" "$IMAGE" "$BACKUP" "$DB_REVISION_BEFORE" >>"$STATE/history.log"
  log "deploy healthy: $REVISION"
  exit 0
fi

log "new build is unhealthy; restoring the image from this attempt's verified rollback receipt"
docker logs --tail 80 "$(app_container)" 2>&1 | sed -E 's/(password|secret|token|key)=[^ ]*/\1=***/Ig' || true
if [ -f "$ATTEMPT/override" ]; then
  cp "$ATTEMPT/override" "$OVERRIDE"
  chmod 644 "$OVERRIDE"
else
  rm -f "$OVERRIDE"
fi
recreate_app
printf '%s FAILED %s, image rolled back, backup=%s\n' "$(date -u +%FT%TZ)" "$REVISION" "$BACKUP" >>"$STATE/history.log"
if wait_healthy; then
  fail "deploy of $REVISION failed its health check; the previous image is running again"
fi
fail "deploy of $REVISION failed and the previous image is not healthy either. If migrations ran, follow docs/studytomy/DEPLOYMENT.md (Rolling back) with $BACKUP."
