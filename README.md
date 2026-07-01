# To-Do Web — Interface React de gestion de tâches

Interface web CRUD pour l'[API To-Do NestJS](../todo-api-nest). Elle permet de
créer, lister, filtrer, éditer et supprimer des tâches en consommant l'API REST.
Inclut l'**authentification JWT** (inscription, connexion, refresh automatique),
des **routes protégées** et le **RBAC côté UI** (lien admin réservé aux ADMIN).

## Stack

| Élément        | Détail                                       |
| -------------- | -------------------------------------------- |
| Framework      | React 19 + TypeScript (strict)               |
| Bundler        | Vite 8                                        |
| Données / cache| TanStack Query (React Query) v5              |
| HTTP           | Axios (intercepteurs + refresh auto)         |
| Routing        | react-router-dom (routes protégées)          |
| Auth           | JWT (access + refresh) + jwt-decode          |
| Styles         | Tailwind CSS v4 (plugin Vite)                |
| Formulaires    | react-hook-form + zod                         |
| Modales / a11y | Radix UI Dialog                               |
| Notifications  | react-hot-toast                               |

## Prérequis

- Node.js 20+ et npm
- L'**API NestJS démarrée** (par défaut `http://localhost:3000`) — voir
  [todo-api-nest](../todo-api-nest).

## ⚠️ Activer CORS côté API NestJS

Le navigateur bloque les requêtes cross-origin par défaut. L'API NestJS doit
donc autoriser l'origine du frontend Vite (`http://localhost:5173`). Dans le
projet **todo-api-nest**, ouvrez `src/main.ts` et ajoutez `app.enableCors()`
avant `app.listen(...)` :

```ts
// src/main.ts (côté API NestJS)
app.enableCors({
  origin: 'http://localhost:5173', // ou true pour autoriser toutes les origines en dev
});
```

Sans cela, les appels échoueront avec une erreur CORS dans la console.

## Installation

```bash
npm install
```

## Configuration

L'URL de l'API est lue depuis la variable d'environnement `VITE_API_URL`.
Copiez le fichier d'exemple puis adaptez si besoin :

```bash
cp .env.example .env
```

| Variable       | Description               | Défaut                  |
| -------------- | ------------------------- | ----------------------- |
| `VITE_API_URL` | URL de base de l'API REST | `http://localhost:3000` |

> Les variables Vite doivent être préfixées par `VITE_` pour être exposées au
> client. Après modification du `.env`, redémarrez le serveur de dev.

## Lancement en développement

```bash
npm run dev
```

L'interface est disponible sur http://localhost:5173.

## Autres commandes

| Commande          | Description                                   |
| ----------------- | --------------------------------------------- |
| `npm run dev`     | Serveur de développement (HMR)                |
| `npm run build`   | Vérification des types + build de production  |
| `npm run preview` | Prévisualise le build de production           |
| `npm run lint`    | Analyse le code avec oxlint                    |

## Lancement via Docker

L'application est servie en fichiers statiques par **Nginx** (image multi-stage :
build Node → service Nginx, avec fallback SPA et compression gzip).

> ⚠️ **`VITE_API_URL` est figée au moment du build**, pas au runtime. Pour cibler
> une autre API, il faut **reconstruire** l'image avec le bon `--build-arg`.
> Les fichiers `.env` sont volontairement exclus du contexte de build
> (voir `.dockerignore`) afin de ne pas écraser cet argument.

### Avec `docker build` / `docker run`

```bash
# Build (l'API par défaut est http://localhost:3000)
docker build -t todo-web .

# Ou en ciblant une autre API :
docker build --build-arg VITE_API_URL=http://mon-api:3000 -t todo-web .

# Lancer, exposé sur http://localhost:8080
docker run --rm -p 8080:80 todo-web
```

### Avec docker compose

```bash
# VITE_API_URL et WEB_PORT sont lus depuis .env (valeurs par défaut :
# http://localhost:3000 et 8080).
docker compose up --build
```

> Servi depuis Docker, le frontend n'est plus sur le port 5173 mais **8080**.
> Pensez à autoriser cette origine côté API : `app.enableCors({ origin: 'http://localhost:8080' })`.

## Authentification

Toutes les routes `/tasks` (et `/users`) de l'API sont protégées : l'interface
gère un flux JWT complet.

### Flux côté front

1. **Inscription** (`/register`) ou **connexion** (`/login`) → l'API renvoie
   `{ accessToken, refreshToken }`.
2. Chaque requête sortante reçoit l'en-tête `Authorization: Bearer <accessToken>`
   (intercepteur de requête Axios).
3. **Restauration de session** au démarrage : si un refresh token est présent,
   l'app tente `POST /auth/refresh` puis `GET /auth/me` pour recharger le profil
   (un écran de chargement global est affiché pendant ce temps).
4. **Refresh automatique** : sur une réponse `401`, l'intercepteur de réponse
   déclenche **un seul** `POST /auth/refresh`, met à jour les jetons puis
   **rejoue** la requête initiale. Les requêtes concurrentes qui échouent
   pendant ce temps sont mises en **file d'attente** et rejouées ensuite. Un
   drapeau `_retry` empêche toute boucle infinie.
5. Si le refresh échoue, les jetons sont purgés et l'utilisateur est redirigé
   vers `/login`.
6. **Déconnexion** : appel `POST /auth/logout` (invalide le refresh token côté
   serveur) + purge locale + redirection vers `/login`.

### Stratégie de stockage des jetons

| Jeton         | Emplacement                 | Raison                                          |
| ------------- | --------------------------- | ----------------------------------------------- |
| Access token  | **en mémoire** (module JS)  | Limite l'exposition au vol par XSS              |
| Refresh token | **`localStorage`**          | Survit au rechargement de page (compromis SPA)  |

> **Limite / alternative** : conserver le refresh token dans `localStorage`
> reste vulnérable au XSS. L'alternative plus sûre est un **cookie `httpOnly`**
> (inaccessible au JavaScript) géré côté API, au prix d'une gestion CSRF. Le
> choix actuel est un compromis pragmatique côté SPA.

### RBAC côté UI

- La barre de navigation n'affiche le lien **Admin** que si `roles` contient
  `admin`.
- La page `/admin` est protégée par `RoleRoute` : un non-admin qui force l'URL
  est redirigé vers l'accueil.

> ⚠️ **Le contrôle de rôle côté front est purement cosmétique.** La vraie
> sécurité est assurée par l'API (RolesGuard) : `GET /users` renvoie `403` à un
> utilisateur non-admin, quoi qu'affiche l'interface. Ne jamais s'y fier seule.

## Fonctionnalités

- **Authentification** : inscription, connexion, déconnexion, sessions
  persistantes (refresh) et routes protégées.
- Liste des tâches triées par date de création (les plus récentes d'abord — tri
  assuré par l'API).
- Création / édition via une **modale** réutilisable (react-hook-form + zod).
- Changement de statut **rapide** depuis chaque carte (sans ouvrir la modale).
- Suppression avec **boîte de dialogue de confirmation**.
- Filtre par statut (Tous / À faire / En cours / Terminée).
- Recherche texte (titre + description) avec **debounce ~300 ms**.
- États de **chargement** (skeletons), d'**erreur** et **vides** gérés.
- **Invalidation automatique** du cache React Query après chaque mutation.
- **Notifications toast** de succès / erreur après chaque action.
- Accessibilité de base : labels, gestion du focus et attributs ARIA sur les
  modales (via Radix Dialog).

## Validation des formulaires (zod)

| Champ             | Règles                                                                 |
| ----------------- | ---------------------------------------------------------------------- |
| `title`           | obligatoire, 3 à 100 caractères                                        |
| `description`     | optionnelle, 500 caractères max                                        |
| `status`          | uniquement à l'édition, l'un des 3 statuts                             |
| `email`           | format email valide (login + register)                                 |
| `password`        | login : requis · register : 8+ car., 1 minuscule/majuscule/chiffre/spécial |
| `confirmPassword` | register : doit correspondre au mot de passe                           |

Les règles du mot de passe à l'inscription sont **alignées sur celles de l'API**
(`RegisterDto`). Les erreurs serveur sont affichées : `401 « Identifiants
invalides »` à la connexion, `409` (email déjà utilisé) à l'inscription.

## Structure du projet

```
src/
├── api/
│   ├── client.ts          # axios + intercepteurs (Bearer, refresh auto, file d'attente)
│   ├── tokenStore.ts       # access token en mémoire, refresh token en localStorage
│   ├── auth.api.ts         # register, login, logout, getMe, refresh
│   ├── users.api.ts        # getUsers (GET /users, ADMIN)
│   └── tasks.api.ts        # getTasks, getTask, createTask, updateTask, deleteTask
├── auth/
│   ├── AuthContext.tsx     # état global (user, isAuthenticated, login/register/logout)
│   ├── useAuth.ts          # hook d'accès au contexte
│   ├── ProtectedRoute.tsx  # redirige vers /login si non connecté (+ layout Navbar)
│   ├── PublicOnlyRoute.tsx # renvoie vers / si déjà connecté (login/register)
│   └── RoleRoute.tsx       # protège une route par rôle (RBAC UI)
├── pages/
│   ├── LoginPage.tsx       # connexion (react-hook-form + zod)
│   ├── RegisterPage.tsx    # inscription (+ confirmation du mot de passe)
│   ├── TasksPage.tsx       # vue To-Do (anciennement dans App.tsx)
│   └── AdminPage.tsx       # liste des utilisateurs (ADMIN)
├── hooks/
│   ├── useTasks.ts         # useTasks, useCreateTask, useUpdateTask, useDeleteTask
│   └── useDebounce.ts      # debounce générique (recherche)
├── lib/
│   └── errors.ts           # extraction des messages d'erreur (format NestJS)
├── types/
│   ├── task.ts             # Task, TaskStatus, DTOs
│   └── auth.ts             # AuthUser, AuthTokens, Role, payload JWT typé, DTOs
├── components/
│   ├── Navbar.tsx          # email, lien admin conditionnel, déconnexion
│   ├── FullScreenLoader.tsx# écran de chargement (restauration de session)
│   ├── TaskList.tsx        # grille + états chargement / erreur / vide
│   ├── TaskItem.tsx        # carte d'une tâche + actions
│   ├── TaskForm.tsx        # formulaire création / édition (modale)
│   ├── TaskFilters.tsx     # filtre statut + recherche
│   ├── StatusBadge.tsx     # badge coloré selon le statut
│   └── ConfirmDialog.tsx   # confirmation de suppression
├── App.tsx                 # AuthProvider + routeur (routes publiques/protégées/admin)
└── main.tsx                # providers React Query + Toaster
```

## Note sur `TaskStatus`

Le tsconfig active `erasableSyntaxOnly`, qui interdit les `enum` TypeScript
classiques. `TaskStatus` est donc modélisé par un objet `const` figé + un type
dérivé du même nom (dans [`src/types/task.ts`](src/types/task.ts)) : on l'utilise
comme un enum (`TaskStatus.PENDING`) aussi bien en valeur qu'en type.
