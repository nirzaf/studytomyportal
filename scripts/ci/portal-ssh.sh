#!/usr/bin/env bash
# Open a pinned, authenticated connection before allowing one forced command.
# Only the connection phase can delegate to another hosted runner.
set -euo pipefail
export LC_ALL=C
umask 077

for setting in SSH_HOST SSH_USER SSH_PRIVATE_KEY SSH_KNOWN_HOSTS SSH_PORT; do
  if [[ -z ${!setting:-} ]]; then
    echo "::error::Missing production setting $setting. No command sent."
    exit 1
  fi
done
[[ "$MODE" == check || "$MODE" == publish ]]
AUTOMATIC=${AUTOMATIC:-false}
[[ "$AUTOMATIC" == false || ( "$AUTOMATIC" == true && "$MODE" == publish ) ]]
[[ "$GITHUB_SHA" =~ ^[a-f0-9]{40}$ && "$SSH_PORT" =~ ^[0-9]+$ ]]
if [[ "$MODE" == publish ]]; then
  : "${GH_TOKEN:?Missing publish token}"
  tooling=$(python3 deploy/portal/receive.py --digest)
  [[ "$IMAGE" =~ ^ghcr\.io/nirzaf/studytomyportal@sha256:[a-f0-9]{64}$ ]]
  [[ "$EXPECTED_PREVIOUS" =~ ^[a-f0-9]{40}$ && "$PREVIOUS_IDENTITY" =~ ^([a-f0-9]{40}|sha256:[a-f0-9]{64})$ && "$tooling" =~ ^[a-f0-9]{64}$ ]]
  remote="publish $IMAGE $GITHUB_SHA $EXPECTED_PREVIOUS $PREVIOUS_IDENTITY $tooling"
  if [[ "$AUTOMATIC" == true ]]; then
    [[ "${GITHUB_RUN_ID:-}" =~ ^[1-9][0-9]{0,15}$ && "${GITHUB_RUN_ATTEMPT:-}" =~ ^[1-9][0-9]{0,15}$ ]]
    remote="publish-auto $GITHUB_RUN_ID $GITHUB_RUN_ATTEMPT $IMAGE $GITHUB_SHA $EXPECTED_PREVIOUS $PREVIOUS_IDENTITY $tooling"
  fi
fi

dir=$(mktemp -d)
target="$SSH_USER@$SSH_HOST"
client=(ssh -F /dev/null -S "$dir/control" -p "$SSH_PORT" -o BatchMode=yes)
cleanup() {
  "${client[@]}" -O exit "$target" >/dev/null 2>&1 || true
  rm -rf "$dir"
}
trap cleanup EXIT
printf '%s\n' "$SSH_PRIVATE_KEY" > "$dir/key"
printf '%s\n' "$SSH_KNOWN_HOSTS" > "$dir/known_hosts"
unset SSH_PRIVATE_KEY SSH_KNOWN_HOSTS

# OpenSSH retries only TCP establishment. -N never opens a command channel.
if ! "${client[@]}" -M -N -f -n -i "$dir/key" -o IdentitiesOnly=yes \
    -o UserKnownHostsFile="$dir/known_hosts" -o GlobalKnownHostsFile=/dev/null \
    -o StrictHostKeyChecking=yes -o ConnectionAttempts=3 -o ConnectTimeout=15 \
    -o ServerAliveInterval=30 -o ServerAliveCountMax=3 "$target" \
    > /dev/null 2>"$dir/error"; then
  network='^ssh: connect to host .+ port [0-9]+: (Connection timed out|No route to host|Network is unreachable|Connection refused)$'
  error=$(<"$dir/error")
  if [[ ${error%$'\r'} =~ $network ]]; then
    if [[ "$GITHUB_JOB" == deploy ]]; then
      echo "::warning::SSH could not reach the VPS. No command sent. Switching runner pools."
      echo "handoff=true" >> "$GITHUB_OUTPUT"
      exit 0
    fi
    echo "::error::Neither runner could reach the VPS. No command sent. Check VPS routing and SSH availability."
  else
    echo "::error::SSH setup failed. Verify the pinned host key, deploy identity and SSH settings. No command sent."
  fi
  exit 1
fi
"${client[@]}" -O check "$target"
if [[ "$MODE" == check ]]; then
  echo "Authenticated the pinned Portal SSH connection. No command sent."
  exit 0
fi

# Approval or handoff can take time. The receiver independently checks the live
# predecessor, installed tooling, recovery points and image under its lock.
if [[ $(gh api "repos/$GITHUB_REPOSITORY/commits/main" --jq .sha) != "$GITHUB_SHA" ]]; then
  echo "::error::Could not confirm the current main revision. No command sent."
  exit 1
fi
# A missing control socket must never cause a new TCP connection. Once the
# command might have been delivered, even exit 255 is an ambiguous outcome.
status=0
printf '%s' "$GH_TOKEN" | "${client[@]}" -T -o ProxyCommand=false "$target" "$remote" || status=$?
if (( status != 0 )); then
  echo "::error::Portal publish exited $status. Check the live revision and server history before any manual retry."
  exit "$status"
fi
echo "published=true" >> "$GITHUB_OUTPUT"
