#!/usr/bin/env bash
# Compare an independently verified deployed revision to the exact candidate.
# A missing history or ambiguous target is an error, never an unchanged result.
set -euo pipefail
script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec bun "$script_dir/ci/deploy-changed.ts" "$@"
