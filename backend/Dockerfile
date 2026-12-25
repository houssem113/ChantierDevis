#syntax=docker/dockerfile:1

# Image de base commune : FrankenPHP (Caddy + PHP 8.4)
FROM dunglas/frankenphp:1-php8.4 AS frankenphp_base

WORKDIR /app

RUN apt-get update \
	&& apt-get install -y --no-install-recommends file git unzip \
	&& rm -rf /var/lib/apt/lists/*

RUN set -eux; \
	install-php-extensions \
		@composer \
		apcu \
		intl \
		opcache \
		pdo_pgsql \
		zip \
	;

# https://getcomposer.org/doc/03-cli.md#composer-allow-superuser
ENV COMPOSER_ALLOW_SUPERUSER=1

COPY --link docker/conf.d/10-app.ini $PHP_INI_DIR/app.conf.d/
COPY --link --chmod=755 docker/docker-entrypoint.sh /usr/local/bin/docker-entrypoint
COPY --link docker/Caddyfile /etc/frankenphp/Caddyfile

ENV PHP_INI_SCAN_DIR=":$PHP_INI_DIR/app.conf.d"

ENTRYPOINT ["docker-entrypoint"]

HEALTHCHECK --start-period=60s CMD curl -f http://localhost:2019/metrics || exit 1
CMD ["frankenphp", "run", "--config", "/etc/frankenphp/Caddyfile"]

# Image de développement : le code est monté depuis l'hôte
FROM frankenphp_base AS frankenphp_dev

ENV APP_ENV=dev
ENV XDEBUG_MODE=off

RUN mv "$PHP_INI_DIR/php.ini-development" "$PHP_INI_DIR/php.ini"

RUN set -eux; \
	install-php-extensions xdebug;

COPY --link docker/conf.d/20-app.dev.ini $PHP_INI_DIR/app.conf.d/
