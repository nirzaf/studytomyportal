#!/usr/bin/env bash
# Run on the staging VM. The checkout contains no registry or Git credentials.
set -euo pipefail
umask 077
cd "$(dirname "$0")"
exec 9>.release.lock
flock -n 9 || { echo 'Another staging release is running.' >&2; exit 1; }
mkdir -p backups logs

healthy() {
  local path
  for path in api/v1/health api/health login; do
    curl --fail --silent --show-error --max-time 15 --retry 2 \
      "https://lms.studytomy.com/$path" -o /dev/null || return 1
  done
}

schema() {
  docker compose exec -T db psql -U studytomy -d studytomy -At -v ON_ERROR_STOP=1 \
    -c 'SELECT version_num FROM alembic_version ORDER BY version_num'
}

activate() {
  REVISION="$1" docker compose up -d --no-deps --wait --wait-timeout 180 portal &&
    healthy
}

current=$(sed -n 's/^REVISION=//p' .env)
[[ "$current" =~ ^[0-9a-f]{40}$ ]] || { echo 'Missing current revision.' >&2; exit 1; }
docker compose config -q
case "${1:-deploy}" in
  status)
    echo "Staging $current"
    docker compose ps
    healthy
    exit 0 ;;
  deploy)
    git --git-dir=source.git fetch --quiet --depth=1 origin main
    next=$(git --git-dir=source.git rev-parse --verify 'FETCH_HEAD^{commit}') ;;
  rollback)
    [[ -s .previous ]] || { echo 'No prior release on this VM.' >&2; exit 1; }
    read -r next old_schema < .previous
    [[ "$old_schema" = "$(schema)" ]] || { echo 'Schema changed. Review the database backup before rolling back.' >&2; exit 1; }
    ;;
  *) echo 'Usage: release.sh [deploy|status|rollback]' >&2; exit 2 ;;
esac
[[ "$next" =~ ^[0-9a-f]{40}$ ]]
if [[ "$next" = "$current" ]]; then
  healthy
  echo "Already serving $current"
  exit 0
fi

if [[ "${1:-deploy}" = deploy ]] && ! docker image inspect "studytomy-portal:$next" >/dev/null 2>&1; then
  echo "Building $next while $current stays online"
  git --git-dir=source.git archive "$next" | docker build --progress=plain \
    --build-arg LEARNHOUSE_PUBLIC=true --build-arg BUILD_ID="$next" \
    --label "org.opencontainers.image.revision=$next" -t "studytomy-portal:$next" - \
    >"logs/build-$next.log" 2>&1 || { echo "Build failed. See logs/build-$next.log" >&2; exit 1; }
fi
label=$(docker image inspect -f '{{index .Config.Labels "org.opencontainers.image.revision"}}' "studytomy-portal:$next")
[[ "$label" = "$next" ]] || { echo 'Unexpected image revision.' >&2; exit 1; }
before=$(schema)
[[ "$before" =~ ^[0-9a-zA-Z_]+$ ]] || { echo 'Expected one Alembic head.' >&2; exit 1; }
backup="backups/$(date -u +%Y%m%dT%H%M%SZ)-$current.dump"
docker compose exec -T db pg_dump -U studytomy -Fc studytomy >"$backup"
docker compose exec -T db pg_restore --list <"$backup" >/dev/null
echo "Saved $backup"
if ! activate "$next"; then
  echo "Release failed for $next" >&2
  if [[ "$(schema)" = "$before" ]]; then
    activate "$current" || { echo 'Recovery needs attention.' >&2; exit 1; }
    echo "Restored $current"
  else
    echo 'Database changed or unavailable. Inspect the schema before recovery.' >&2
  fi
  exit 1
fi
printf '%s %s\n' "$current" "$before" >.previous.new
mv .previous.new .previous
printf 'REVISION=%s\n' "$next" >.env.new
mv .env.new .env
echo "Serving $next at https://lms.studytomy.com"
