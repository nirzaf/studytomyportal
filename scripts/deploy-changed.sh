#!/usr/bin/env bash
# Print a boolean only on a successful comparison. A missing base must stop the gate.
set -euo pipefail
target=${1:?expected website or portal}
before=${2:?missing push base}
after=${3:?missing push head}
[[ "$before" =~ ^[0-9a-f]{40}$ && "$after" =~ ^[0-9a-f]{40}$ ]] || exit 2

case "$target" in
  website)
    # The website installs the root Bun workspace, then exports apps/website.
    inputs=(apps/website apps/web/components/Playground/visual-practice
      apps/web/components/Studytomy/Tomy
      ':!apps/web/components/Studytomy/Tomy/PortalTomy.tsx' ':!apps/web/components/Studytomy/Tomy/scope.ts'
      package.json bun.lock bunfig.toml .bun-version
      ':!apps/website/tests' ':!apps/website/playwright.config.ts'
      ':!apps/website/vitest.config.ts' ':!apps/website/eslint.config.mjs')
    ;;
  portal)
    # Keep in sync with COPY in the combined Dockerfile and .dockerignore.
    inputs=(Dockerfile .dockerignore apps/web apps/api docker/start.sh docker/nginx.conf
      apps/collab/src apps/collab/package.json apps/collab/bun.lock apps/collab/tsconfig.json
      apps/labs/momentum-pilot/manifest.json deploy/portal/approved-migrations.txt
      ':!apps/web/tests' ':!apps/api/tests' ':!apps/api/src/tests')
    ;;
  *) exit 2 ;;
esac

# Compare both trees, including both sides of cross-application renames.
if git diff --quiet --no-renames "$before" "$after" -- "${inputs[@]}" \
    ':(exclude,icase)*.md' ':(exclude,icase)*.rst' ':(exclude,glob)**/docs/**'; then
  echo false
else
  status=$?
  [[ $status == 1 ]] || exit "$status"
  echo true
fi
