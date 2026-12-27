#!/bin/sh
set -e

if [ "$1" = 'frankenphp' ] || [ "$1" = 'php' ] || [ "$1" = 'bin/console' ]; then
	# vendor/ est un volume Docker : on l'installe au premier démarrage,
	# puis à chaque changement de composer.lock
	stamp=vendor/.composer-lock.sha256

	if [ ! -f vendor/autoload_runtime.php ] || ! sha256sum -c "$stamp" >/dev/null 2>&1; then
		composer install --prefer-dist --no-progress --no-interaction
		sha256sum composer.lock > "$stamp"
	fi

	mkdir -p var/cache var/log
fi

exec docker-php-entrypoint "$@"
