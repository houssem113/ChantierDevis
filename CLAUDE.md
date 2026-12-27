# ChantierDevis

Application de devis pour artisans : une API Symfony et une interface React.

## Organisation

| Dossier     | Contenu                                                  |
|-------------|----------------------------------------------------------|
| `backend/`  | API : code dans `src/`, tests dans `tests/`              |
| `frontend/` | Interface : code et tests (`*.test.tsx`) dans `src/`     |
| `docs/`     | Documentation                                            |
| `design/`   | Maquettes                                                |

## Versions

| Backend            | Version | Frontend        | Version |
|--------------------|---------|-----------------|---------|
| PHP (FrankenPHP)   | 8.4     | Node            | 24      |
| Symfony            | 7.4     | React           | 19.3.1  |
| **API Platform**   | 5.1.0   | TypeScript      | 6.0.3   |
| Doctrine ORM       | 3.8.0   | Vite            | 8.4.6   |
| PostgreSQL         | 17      | Vitest          | 5.1.2   |
| PHPUnit            | 13.5.6  | Testing Library | 16.3.3  |
| PHPStan (niveau 8) | 2.4.1   | ESLint          | 10.17.0 |

**API Platform 5, pas 4** : beaucoup d'exemples en ligne visent la version 4. En cas de doute,
lisez le code dans `vendor/api-platform/` (depuis le conteneur `php`).

Les fichiers `composer.lock` et `package-lock.json` font foi.

## Commandes

Lancez tout depuis la racine du dépôt, Claude Code compris : la règle qui protège `.env` en dépend.
PHP, Composer, Node et npm s'utilisent uniquement dans les conteneurs.

```shell
# Docker
docker compose up -d --build          # démarrer
docker compose logs --tail 50 php     # journaux (php, frontend, database)
docker compose restart php            # réinstalle vendor/ si composer.lock a changé
docker compose restart frontend       # réinstalle node_modules/ si package-lock.json a changé

# Contrôle (obligatoire avant de terminer une tâche)
docker compose exec -T php composer check          # style, PHPStan, PHPUnit
docker compose exec -T frontend npm run check      # types, lint, tests, build

# Pendant le développement
docker compose exec -T php composer cs:fix         # corrige le style PHP
docker compose exec -T php composer stan           # PHPStan seul
docker compose exec -T php composer test           # PHPUnit seul
docker compose exec -T frontend npm run test       # Vitest seul

# Ajouter un paquet (--dev ou -D pour un outil de développement)
docker compose exec -T php composer require <paquet>
docker compose exec -T frontend npm install <paquet>
```

Ne lancez jamais `docker compose down -v` : cette commande supprime la base de données.

## Règles

- **Périmètre** : une tâche backend ne modifie pas `frontend/`, une tâche frontend ne modifie pas
  `backend/`.
- **Montants** : toujours en centimes, dans des entiers (`int` en PHP, `number` entier en
  TypeScript). Jamais de `float`.
- **Types** : pas de `any` en TypeScript.
- **Tests frontend** : aucun appel réseau, remplacez `fetch` (exemple dans
  `frontend/src/App.test.tsx`).
- **Contrôles** : corrigez la cause d'une erreur. Ne baissez pas le niveau de PHPStan, n'ajoutez
  pas de baseline, ne désactivez ni règle ni test.
- **Secrets** : ne lisez jamais le `.env` racine et n'affichez pas les variables d'environnement
  des conteneurs. `.env.example` liste les variables. `backend/.env` ne contient aucun secret.

## Endpoints

Chaque endpoint créé ou modifié doit avoir :

1. **Sa documentation OpenAPI**, visible sur `/api` : description, paramètres, exemple de réponse
   et codes d'erreur. API Platform documente ses ressources ; pour un contrôleur Symfony,
   ajoutez-la (exemple dans `backend/src/OpenApi/HealthOpenApiFactory.php`).
2. **Un test fonctionnel** : cas normal, données invalides, et accès refusé s'il est protégé.
3. **Un test unitaire** pour chaque calcul ou règle métier, placé dans un service et non dans le
   contrôleur.

## Git

- Jamais de commit ni de push sur `main`.
- Travaillez sur une branche dédiée. Un commit demande la confirmation de l'utilisateur.
- Ne poussez aucune branche : l'utilisateur s'en charge.

## Tâche terminée

Une tâche est finie seulement quand la commande de contrôle de la partie modifiée passe et, pour
un endpoint, quand aucun des trois éléments ci-dessus ne manque.
Si le contrôle échoue, dites-le et montrez l'erreur.
