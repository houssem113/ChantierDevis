#!/bin/sh
set -e

# node_modules/ est un volume Docker : on l'installe au premier démarrage,
# puis à chaque changement de package-lock.json
stamp=node_modules/.package-lock.sha256

if ! sha256sum -c "$stamp" >/dev/null 2>&1; then
	npm ci --no-audit --no-fund
	sha256sum package-lock.json > "$stamp"
fi

exec "$@"
