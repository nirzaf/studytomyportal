#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")"
for file in .env.db .env.portal .env.bootstrap .env; do
  if [[ -e "$file" ]]; then
    echo "Found $file. Keep the existing credentials and use release.sh." >&2
    exit 1
  fi
done
if docker volume inspect studytomy_postgres >/dev/null 2>&1; then
  echo 'Existing database found. Recover its credentials before continuing.' >&2
  exit 1
fi
mkdir -p logs backups
password=$(openssl rand -hex 32)
cat >.env.db <<EOF
POSTGRES_USER=studytomy
POSTGRES_DB=studytomy
POSTGRES_PASSWORD=$password
EOF
cat >.env.portal <<EOF
LEARNHOUSE_SQL_CONNECTION_STRING=postgresql://studytomy:$password@db:5432/studytomy
LEARNHOUSE_AUTH_JWT_SECRET_KEY=$(openssl rand -hex 48)
NEXTAUTH_SECRET=$(openssl rand -hex 48)
COLLAB_INTERNAL_KEY=$(openssl rand -hex 48)
EOF
cat >.env.bootstrap <<EOF
LEARNHOUSE_INITIAL_ADMIN_EMAIL=admin@lms.studytomy.com
LEARNHOUSE_INITIAL_ADMIN_PASSWORD=Aa9!$(openssl rand -hex 22)
EOF
