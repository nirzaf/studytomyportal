#!/usr/bin/env bash
# Studytomy Portal production deploy, run on the server by the
# "Deploy Portal" and "Roll back Portal" GitHub workflows.
#
# The installed Studytomy service uses project studytomy, service portal,
# /opt/studytomy/compose.yaml followed by compose.override.yaml. Neither
# administrator-managed file is modified. Only the third, image-only
# compose.studytomy-release.yaml overlay is written by this script.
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

DIR='' IMAGE='' REVISION='' SERVICE='portal' EXPECTED_REVISION='' EXPECTED_IDENTITY='' ROLLBACK_POINT='previous'
while [ $# -gt 0 ]; do
  case "$1" in
    --dir) DIR=$2; shift 2 ;;
    --image) IMAGE=$2; shift 2 ;;
    --revision) REVISION=$2; shift 2 ;;
    --service) SERVICE=$2; shift 2 ;;
    --expected-revision) EXPECTED_REVISION=$2; shift 2 ;;
    --expected-identity) EXPECTED_IDENTITY=$2; shift 2 ;;
    --rollback-point) ROLLBACK_POINT=$2; shift 2 ;;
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
  rollback) [[ "$ROLLBACK_POINT" == previous || "$ROLLBACK_POINT" == previous2 ]] || fail "invalid verified rollback point" ;;
  *) fail "unknown mode: $MODE" ;;
esac

# ── Preflight ────────────────────────────────────────────────────────────────
command -v docker >/dev/null || fail "docker is not installed on the server"
command -v flock >/dev/null || fail "flock (util-linux) is not installed on the server"
docker compose version >/dev/null 2>&1 || fail "the docker compose v2 plugin is not available"
[ -d "$DIR" ] || fail "deploy directory does not exist: $DIR"
cd "$DIR"

BASE=compose.yaml
SITE_OVERRIDE=compose.override.yaml
OVERRIDE=compose.studytomy-release.yaml
PROJECT=studytomy
[ -f "$BASE" ] && [ -f "$SITE_OVERRIDE" ] || fail "expected the existing compose.yaml and compose.override.yaml"
[ ! -L "$BASE" ] && [ ! -L "$SITE_OVERRIDE" ] && [ ! -L "$OVERRIDE" ] || fail "linked Compose paths are not accepted"

STATE=.studytomy-deploy
ROLLBACKS="$STATE/rollback-points"
[ ! -L "$STATE" ] && [ ! -L "$ROLLBACKS" ] || fail "linked deployment state is not accepted"
mkdir -p "$STATE" "$ROLLBACKS" backups
chmod 700 "$STATE" "$ROLLBACKS" backups
exec 9>"$STATE/lock"
flock -n 9 || fail "another deploy is running in $DIR"
if [ -f "$OVERRIDE" ] && ! grep -qxF "$MARKER" "$OVERRIDE"; then
  fail "$OVERRIDE exists and was not written by this script; original Compose files are untouched"
fi

compose() {
  local compose_files=(-p "$PROJECT" -f "$BASE" -f "$SITE_OVERRIDE")
  [ ! -f "$OVERRIDE" ] || compose_files+=(-f "$OVERRIDE")
  docker compose "${compose_files[@]}" "$@"
}
SERVICES=$(compose config --services) || fail "docker compose could not read the verified ordered configuration"
grep -qxF "$SERVICE" <<<"$SERVICES" || fail "service '$SERVICE' is absent"
app_container() { compose ps -q "$SERVICE" | sed -n 1p; }
validate_running_layout() {
  local container=$1 actual_project actual_service actual_files actual_dir
  actual_project=$(docker inspect --format '{{index .Config.Labels "com.docker.compose.project"}}' "$container")
  actual_service=$(docker inspect --format '{{index .Config.Labels "com.docker.compose.service"}}' "$container")
  actual_dir=$(docker inspect --format '{{index .Config.Labels "com.docker.compose.project.working_dir"}}' "$container")
  actual_files=$(docker inspect --format '{{index .Config.Labels "com.docker.compose.project.config_files"}}' "$container")
  [[ "$actual_project" = "$PROJECT" && "$actual_service" = "$SERVICE" && "$actual_dir" = "$DIR" ]] || fail "running Compose project/service/directory identity is unexpected"
  [[ "$actual_files" = "$DIR/$BASE,$DIR/$SITE_OVERRIDE" || "$actual_files" = "$DIR/$BASE,$DIR/$SITE_OVERRIDE,$DIR/$OVERRIDE" ]] || fail "running container has unexpected Compose files; nothing switched"
}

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

# Recovery metadata is always under the trusted root-owned state directory.
# Tags are local recovery-only names; both exact image ID and source label are
# checked before any switch. Never delete old verified artifacts automatically.
validate_receipt() {
  local point=$1 revision image tag
  [[ "$point" =~ ^[a-f0-9]{40}-[a-f0-9]{16}(\.[A-Za-z0-9-]+)?$ ]] || fail "invalid recovery receipt name"
  [ -d "$ROLLBACKS/$point" ] && [ ! -L "$ROLLBACKS/$point" ] || fail "verified rollback receipt is absent"
  for name in revision image-id recovery-tag verified-at; do
    [ -f "$ROLLBACKS/$point/$name" ] && [ ! -L "$ROLLBACKS/$point/$name" ] || fail "incomplete rollback receipt"
  done
  revision=$(cat "$ROLLBACKS/$point/revision"); image=$(cat "$ROLLBACKS/$point/image-id"); tag=$(cat "$ROLLBACKS/$point/recovery-tag")
  [[ "$revision" =~ ^[a-f0-9]{40}$ && "$image" =~ ^sha256:[a-f0-9]{64}$ && "$tag" = "studytomy-portal-recovery:sha-$revision-${image:7:16}" ]] || fail "invalid rollback image identity"
  [ "$(docker image inspect --format '{{.Id}}' "$tag")" = "$image" ] || fail "rollback image bytes are unavailable or changed"
  [ "$(docker image inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$tag")" = "$revision" ] || fail "rollback source revision is unverified"
}
read_slot() {
  local slot=$1 value
  [ -f "$STATE/rollback.$slot" ] && [ ! -L "$STATE/rollback.$slot" ] || fail "verified rollback slot $slot has not been staged"
  value=$(cat "$STATE/rollback.$slot")
  validate_receipt "$value"
  printf '%s\n' "$value"
}
archive_running() {
  local container=$1 backup=${2:-} revision image tag point
  revision=$(docker inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$container")
  image=$(docker inspect --format '{{.Image}}' "$container")
  [[ "$revision" =~ ^[a-f0-9]{40}$ && "$image" =~ ^sha256:[a-f0-9]{64}$ ]] || fail "cannot retain a verified running rollback image"
  tag="studytomy-portal-recovery:sha-$revision-${image:7:16}"
  if docker image inspect "$tag" >/dev/null 2>&1; then
    [ "$(docker image inspect --format '{{.Id}}' "$tag")" = "$image" ] || fail "existing recovery tag identifies different bytes"
  else
    docker image tag "$image" "$tag"
  fi
  point=$(mktemp -d "$ROLLBACKS/$revision-${image:7:16}.XXXXXX")
  printf '%s\n' "$revision" >"$point/revision"
  printf '%s\n' "$image" >"$point/image-id"
  printf '%s\n' "$tag" >"$point/recovery-tag"
  date -u +%FT%TZ >"$point/verified-at"
  if [ -n "$backup" ]; then printf '%s\n' "$backup" >"$point/database-backup"; fi
  if [ -f "$OVERRIDE" ]; then cp "$OVERRIDE" "$point/prior-managed-overlay"; fi
  validate_receipt "$(basename "$point")"
  basename "$point"
}
restore_receipt() {
  local point=$1
  validate_receipt "$point"
  write_override "$(cat "$ROLLBACKS/$point/recovery-tag")"
  recreate_app && wait_healthy || return 1
  [ "$(docker inspect --format '{{.Image}}' "$(app_container)")" = "$(cat "$ROLLBACKS/$point/image-id")" ]
}
set_slot() {
  local slot=$1 point=$2 tmp
  validate_receipt "$point"
  tmp=$(mktemp "$STATE/rollback-pointer.XXXXXX")
  printf '%s\n' "$point" >"$tmp"
  mv "$tmp" "$STATE/rollback.$slot"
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

recreate_app() { compose up -d --no-deps --force-recreate --no-build --pull never "$SERVICE"; }

# Both verified prior rollback points must exist before the first switch.
PRIOR1=$(read_slot previous)
PRIOR2=$(read_slot previous2)
[[ "$PRIOR1" != "$PRIOR2" && "$(cat "$ROLLBACKS/$PRIOR1/image-id")" != "$(cat "$ROLLBACKS/$PRIOR2/image-id")" ]] || fail "two independent verified rollback points are required"
CURRENT=$(app_container)
[ -n "$CURRENT" ] || fail "service '$SERVICE' has no running container"
validate_running_layout "$CURRENT"
wait_healthy || fail "current Portal is not healthy before a switch"
CURRENT_IMAGE_ID=$(docker inspect --format '{{.Image}}' "$CURRENT")
[[ "$CURRENT_IMAGE_ID" != "$(cat "$ROLLBACKS/$PRIOR1/image-id")" && "$CURRENT_IMAGE_ID" != "$(cat "$ROLLBACKS/$PRIOR2/image-id")" ]] || fail "prior rollback slots must differ from the live image"

# ── Rollback mode ────────────────────────────────────────────────────────────
if [ "$MODE" = rollback ]; then
  # Keep the current verified artifact recoverable if the rollback fails.
  FROM=$(archive_running "$CURRENT")
  TARGET=$PRIOR1
  OTHER=$PRIOR2
  if [ "$ROLLBACK_POINT" = previous2 ]; then TARGET=$PRIOR2; OTHER=$PRIOR1; fi
  log "restoring the explicitly selected verified rollback point $ROLLBACK_POINT"
  if restore_receipt "$TARGET"; then
    restored_revision=$(cat "$ROLLBACKS/$TARGET/revision")
    set_slot previous "$FROM"
    set_slot previous2 "$OTHER"
    printf '%s rollback to %s\n' "$(date -u +%FT%TZ)" "$restored_revision" >>"$STATE/history.log"
    printf 'ROLLBACK_REVISION=%s\n' "$restored_revision"
    exit 0
  fi
  log "rollback failed health/identity checks; restoring the verified pre-rollback image"
  if restore_receipt "$FROM"; then fail "rollback failed; original image restored"; fi
  fail "rollback and recovery failed; consult private operator evidence before a database restore"
fi

# ── Deploy mode ──────────────────────────────────────────────────────────────
[ -f "$SCRIPT_DIR/migration_guard.py" ] || fail "migration_guard.py missing next to deploy.sh"
[ -f "$SCRIPT_DIR/approved-migrations.txt" ] || fail "approved-migrations.txt missing next to deploy.sh"
APPROVED=$(sed -e 's/#.*//' "$SCRIPT_DIR/approved-migrations.txt" | tr -s '[:space:]' ' ' | sed -e 's/^ //' -e 's/ $//')

# Verify the public gate's exact previous revision against the live OCI label
# under the server-side lock, before registry pull, backup or container switch.
[[ "$EXPECTED_REVISION" =~ ^[0-9a-f]{40}$ ]] || fail "missing verified previous source revision"
actual_revision=$(docker inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$CURRENT")
[ "$actual_revision" = "$EXPECTED_REVISION" ] || fail "live Portal revision changed after validation; nothing was deployed"
if [[ "$EXPECTED_IDENTITY" =~ ^sha256:[a-f0-9]{64}$ ]]; then
  [ "$CURRENT_IMAGE_ID" = "$EXPECTED_IDENTITY" ] || fail "live Portal image identity changed after validation"
else
  [ "$EXPECTED_IDENTITY" = "$EXPECTED_REVISION" ] || fail "invalid prior identity evidence"
fi
if [ "$actual_revision" = "$REVISION" ]; then
  log "requested exact revision is already healthy; nothing was changed"
  exit 0
fi
log "currently running Portal revision: $actual_revision"

# 1. Pull the new image with a throwaway registry login.
TOKEN=$(cat)
[ -n "$TOKEN" ] || fail "no registry token on stdin"
PULL_CONFIG=$(mktemp -d)
trap 'rm -rf "$PULL_CONFIG"' EXIT
printf '%s' "$TOKEN" | docker --config "$PULL_CONFIG" login ghcr.io -u studytomy-deploy --password-stdin >/dev/null
unset TOKEN
docker --config "$PULL_CONFIG" pull --quiet "$IMAGE"
rm -rf "$PULL_CONFIG"
NEW_IMAGE_ID=$(docker image inspect --format '{{.Id}}' "$IMAGE")
[[ "$NEW_IMAGE_ID" =~ ^sha256:[a-f0-9]{64}$ ]] || fail "pulled image has no exact identity"
[ "$(docker image inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$IMAGE")" = "$REVISION" ] || fail "pulled image source label differs from the reviewed commit"

# 2. Migration guard, run in the new image against the production database.
GUARD_OVERRIDE=$(mktemp "$STATE/guard.XXXXXX")
printf 'services:\n  %s:\n    image: %s\n' "$SERVICE" "$IMAGE" >"$GUARD_OVERRIDE"
GUARD_FILES=(-p "$PROJECT" -f "$BASE" -f "$SITE_OVERRIDE")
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

# 4. Keep an exact verified local recovery-only image and immutable receipt.
# Previous slots remain untouched until the new candidate is healthy.
ATTEMPT=$(archive_running "$CURRENT" "$BACKUP")
printf '%s\n' "$BACKUP" >"$STATE/last-backup"
write_override "$IMAGE"
log "starting $SERVICE on the reviewed image digest"

# 5. Health and exact immutable identity. A compose command failure also rolls back.
if recreate_app && wait_healthy && [ "$(docker inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$(app_container)")" = "$REVISION" ] && [ "$(docker inspect --format '{{.Image}}' "$(app_container)")" = "$NEW_IMAGE_ID" ]; then
  set_slot previous2 "$PRIOR1"
  set_slot previous "$ATTEMPT"
  printf '%s deployed %s %s backup=%s db_before=%s\n' "$(date -u +%FT%TZ)" "$REVISION" "$IMAGE" "$BACKUP" "$DB_REVISION_BEFORE" >>"$STATE/history.log"
  log "deploy healthy: $REVISION"
  exit 0
fi

# Never print container logs (which may contain learner or private traffic) to
# GitHub. Keep diagnostic evidence root-only on the trusted server.
log "new release unsuccessful; restoring the exact verified prior image"
docker logs --tail 80 "$(app_container)" >"$STATE/failed-${REVISION}.log" 2>&1 || true
if restore_receipt "$ATTEMPT"; then
  printf '%s FAILED %s, image restored, backup=%s\n' "$(date -u +%FT%TZ)" "$REVISION" "$BACKUP" >>"$STATE/history.log"
  fail "deploy failed its switch, health or revision check; verified prior image restored"
fi
fail "deploy failed and the previous image is not healthy; consult the private backup/recovery evidence before database changes"
