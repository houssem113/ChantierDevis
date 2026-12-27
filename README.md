# ChantierDevis

Application de devis pour artisans.

| Dossier     | Contenu                                         |
|-------------|-------------------------------------------------|
| `backend/`  | API : Symfony 7.4, API Platform, PHP 8.4        |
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
docker compose exec php bin/phpunit       # tests
docker compose exec php bin/console       # console Symfony
docker compose exec php composer ...      # Composer
docker compose exec frontend npm run typecheck   # vérification des types
docker compose exec frontend npm run lint        # ESLint
docker compose exec frontend npm run build       # build dans frontend/dist/
docker compose down                       # arrêt
docker compose down -v                    # arrêt et suppression des données (base, vendor, node_modules)
```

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
- Pour ajouter une dépendance npm : `docker compose exec frontend npm install <paquet>`.
  Après un `git pull` qui modifie `package-lock.json` : `docker compose restart frontend`.
- Les secrets sont uniquement dans le `.env` racine. `backend/.env` est versionné et n'en
  contient aucun.
