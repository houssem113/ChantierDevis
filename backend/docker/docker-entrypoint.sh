#!/bin/sh
set -e

if [ "$1" = 'frankenphp' ] || [ "$1" = 'php' ] || [ "$1" = 'bin/console' ]; then
	# vendor/ est un volume Docker : on l'installe au premier démarrage
	if [ ! -f vendor/autoload_runtime.php ]; then
		composer install --prefer-dist --no-progress --no-interaction
	fi

	mkdir -p var/cache var/log
fi

exec docker-php-entrypoint "$@"
