#syntax=docker/dockerfile:1

# Image de développement : le code est monté depuis l'hôte
FROM node:24-alpine AS frontend_dev

WORKDIR /app

COPY --link --chmod=755 docker-entrypoint.sh /usr/local/bin/frontend-entrypoint

EXPOSE 5174

ENTRYPOINT ["frontend-entrypoint"]
CMD ["npm", "run", "dev"]
