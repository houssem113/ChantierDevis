# ChantierDevis

Application de devis pour artisans.

| Dossier     | Contenu                                         |
|-------------|-------------------------------------------------|
| `backend/`  | API : Symfony 7.4, API Platform 5, PHP 8.4      |
| `frontend/` | Interface : React 19, TypeScript, Vite          |
| `docs/`     | Documentation                                   |
| `design/`   | Maquettes                                       |

## Prérequis

- Windows 11 avec Docker Desktop (moteur WSL2) et Docker Compose v2
- Git

PHP, Composer, Node et PostgreSQL tournent dans les conteneurs : rien à installer en local.

## Démarrage

Une seule fois, depuis la racine du dépôt (PowerShell) :

```powershell
Copy-Item .env.example .env
```

Puis remplacez les valeurs `change-me` de `.env` (ce fichier n'est pas versionné).

Démarrer :

```powershell
docker compose up -d --build
```

Au premier lancement, les dépendances Composer s'installent dans un volume Docker :
comptez une à deux minutes avant que l'API réponde (`docker compose logs -f php`).
Les dépendances npm s'installent de la même façon (`docker compose logs -f frontend`).

Ouvrez ensuite http://localhost:5174. La page interroge l'API une seule fois, au chargement :
si elle affiche « API indisponible » pendant l'installation, rechargez-la un peu plus tard.

Autres commandes :

```powershell
docker compose exec php bin/console       # console Symfony
docker compose exec php composer ...      # Composer
docker compose down                       # arrêt
docker compose down -v                    # arrêt et suppression des données (base, vendor, node_modules)
```

## Contrôles

Une seule commande par partie, à lancer avant chaque commit :

```powershell
docker compose exec php composer check       # style, PHPStan (niveau 8), PHPUnit
docker compose exec frontend npm run check   # types, ESLint, Vitest, build
```

Chaque étape se lance aussi séparément :

| Backend             | Rôle                       | Frontend            | Rôle                        |
|---------------------|----------------------------|---------------------|-----------------------------|
| `composer cs:check` | Vérifie le style           | `npm run typecheck` | Vérifie les types           |
| `composer cs:fix`   | Corrige le style           | `npm run lint`      | ESLint                      |
| `composer stan`     | PHPStan                    | `npm run test`      | Vitest                      |
| `composer test`     | PHPUnit                    | `npm run build`     | Build dans `frontend/dist/` |

## CI

GitHub Actions (`.github/workflows/ci.yml`) lance les mêmes contrôles sur chaque Pull Request vers
`main` et sur chaque push sur `main` :

| Job        | Commande         |
|------------|------------------|
| `backend`  | `composer check` |
| `frontend` | `npm run check`  |

Les deux jobs tournent toujours, sans Docker ni PostgreSQL. `APP_SECRET` et `DATABASE_URL` y ont de
fausses valeurs : aucun secret n'est nécessaire.

## Adresses

| Adresse                              | Service                                   |
|--------------------------------------|-------------------------------------------|
| http://localhost:5174                | Interface (serveur de développement Vite) |
| http://localhost:8081/api/health     | Santé de l'API (`{"status":"ok"}`)        |
| http://localhost:8081/api            | Documentation API Platform (Swagger UI)   |
| `localhost:5434`                     | PostgreSQL (identifiants dans `.env`)     |

Les ports se changent dans `.env` (`HTTP_PORT`, `DATABASE_PORT`, `FRONTEND_PORT`).

## Bon à savoir

- `backend/vendor/` et `backend/var/` vivent dans des volumes Docker, pour la performance
  sous Windows : ils restent vides côté Windows. Pour l'autocomplétion de l'IDE, copiez
  `vendor/` au besoin : `docker compose cp php:/app/vendor backend/`.
- Même principe pour `frontend/node_modules/`. Pour l'IDE :
  `docker compose cp frontend:/app/node_modules frontend/`.
- `npm run dev` est lancé par le conteneur `frontend`. Le port 5174 évite un conflit avec 5173,
  le port par défaut de Vite.
- Le navigateur appelle `/api` sur le port du frontend et Vite transmet au service `php`
  (`frontend/vite.config.ts`).
- Pour ajouter une dépendance : `docker compose exec php composer require <paquet>` ou
  `docker compose exec frontend npm install <paquet>`.
- Après un `git pull` qui modifie `composer.lock` ou `package-lock.json`, redémarrez le service :
  `docker compose restart php` ou `docker compose restart frontend`. Il réinstalle ses dépendances.
- Si `backend/docker/` ou un `Dockerfile` change : `docker compose up -d --build`.
- Les secrets sont uniquement dans le `.env` racine. `backend/.env` est versionné et n'en
  contient aucun.

## Agents IA

- `CLAUDE.md` donne aux agents les versions, les commandes et les règles du projet.
- `.claude/settings.json` interdit à Claude Code de lire le `.env` racine, d'afficher les secrets
  des conteneurs et de lancer `git push`. Il demande confirmation avant `git commit`.
  Lancez Claude Code depuis la racine du dépôt : la règle sur `.env` en dépend.
- Ces règles évitent les erreurs, mais ne sont pas une barrière étanche : protégez aussi `main`
  sur GitHub.
- `.claude/settings.local.json` contient vos réglages personnels et n'est pas versionné.
