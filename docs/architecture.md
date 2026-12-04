# Architecture et choix techniques

Ce document explique comment l'application fonctionne, pour pouvoir la présenter et justifier les choix en soutenance.

## Vue d'ensemble

```
Navigateur ──► Nginx (conteneur frontend, port 4200)
                 ├── /            fichiers Angular compilés
                 └── /api/*  ──►  Spring Boot (conteneur backend, port 8080) ──► PostgreSQL (conteneur db)
```

- Nginx sert l'application Angular **et** transmet les appels `/api` à l'API. Le front et l'API ont donc la même origine, sans configuration CORS nécessaire en production.
- En développement, `proxy.conf.json` joue le même rôle avec `ng serve`.

## Modèle de données

```
User 1 ──── * Tracker 1 ──── * Entry
                                (unique : tracker + date)
TrackerTemplate (modèles recommandés, indépendants)
```

| Entité | Rôle |
|---|---|
| `User` | compte (e-mail, mot de passe haché avec BCrypt, rôle) |
| `Tracker` | un suivi : nom, unité, icône, couleur, catégorie, objectif quotidien, type d'objectif (`AT_LEAST` / `AT_MOST`), pas d'ajout rapide |
| `Entry` | la valeur d'un suivi pour un jour donné (+ note facultative) |
| `TrackerTemplate` | suivis proposés à la création, insérés au démarrage par `DataSeeder` |

## Backend (Spring Boot)

Architecture en couches : **Controller → Service → Repository → Entité**.

- **Controllers** : reçoivent les requêtes HTTP, valident le corps (`@Valid`), documentent l'endpoint pour Swagger (`@Operation`, `@ApiResponse`).
- **Services** : logique métier. Chaque méthode reçoit l'id de l'utilisateur connecté et vérifie la propriété (`findByIdAndUserId`) : un utilisateur ne peut jamais accéder aux données d'un autre (réponse 404).
- **DTO** (`record` Java) : le front ne reçoit jamais directement les entités (pas de mot de passe exposé, pas de problème de relations paresseuses).
- **GlobalExceptionHandler** : toutes les erreurs ont le même format JSON (`status`, `message`, `fieldErrors`) que le front sait afficher.

### Authentification JWT

1. `POST /api/auth/login` vérifie le mot de passe (BCrypt) et renvoie un **jeton JWT signé** (HS256, valable 24 h).
2. Le front stocke le jeton et l'envoie dans chaque requête : `Authorization: Bearer <token>`.
3. `JwtAuthFilter` vérifie la signature et l'expiration, puis place l'utilisateur dans le `SecurityContext`.
4. Les controllers récupèrent l'utilisateur avec `@AuthenticationPrincipal`.

API **stateless** : aucune session côté serveur, ce qui convient bien à une API REST consommée par une SPA.

## Frontend (Angular 16)

```
src/app/
├── core/       ce qui est unique dans l'application (services, guards, intercepteurs, modèles)
├── shared/     briques réutilisables (composants, pipes, directive, validateurs)
└── features/   une page = un dossier (auth, dashboard, trackers, insights)
```

### Gestion d'état avec les Signals

`TrackerService` et `EntryService` contiennent l'état partagé dans des `signal` privés, exposés en lecture seule (`asReadonly()`).
Après chaque appel HTTP réussi (création, modification, suppression), le service met à jour son signal. Toutes les pages qui l'utilisent se mettent à jour **automatiquement**, sans recharger les données.

Les pages calculent leurs données avec `computed()` : par exemple, `TrackerDetailComponent.summary` se recalcule seul quand on change de période ou qu'on ajoute une saisie.

### Pourquoi calculer les statistiques côté client ?

L'historique d'une année (au plus 365 saisies par suivi) est chargé une seule fois. Changer de période, de graphique ou de suivi est alors **instantané**, sans requête supplémentaire. `StatsService` ne contient que des fonctions pures (données en entrée, résultat en sortie), donc faciles à tester.

### Composants « de présentation » et composants « conteneurs »

- `TrackerCardComponent`, `ChartComponent`, `HeatmapComponent`… ne font **aucun appel HTTP** : ils reçoivent des données (`@Input`) et émettent des événements (`@Output`). Ils sont réutilisables et simples à tester.
- Les pages (`DashboardComponent`, `TrackerDetailComponent`…) injectent les services et orchestrent.

### Intercepteurs et guards (bonus)

- `authInterceptor` ajoute le jeton à toutes les requêtes `/api`.
- `errorInterceptor` centralise les erreurs : serveur injoignable, 401 → déconnexion et retour à la connexion, 404, 500.
- `authGuard` protège les pages privées (et mémorise la page demandée dans `returnUrl`) ; `guestGuard` empêche un utilisateur connecté de revenir sur `/login`.

### Conseils automatiques

`AdviceService` applique des **règles simples** sur les statistiques : série ≥ 3 jours, taux de réussite de la semaine (≥ 80 % ou < 40 %), évolution de la moyenne (±10 %), meilleur jour de la semaine, plus une astuce par catégorie qui change chaque jour.

### Corrélation (page Analyses)

Coefficient de **Pearson** entre deux suivis, calculé sur les jours où les deux ont une saisie :
`r = cov(X, Y) / (σX · σY)`, entre -1 et 1. |r| < 0,2 : pas de lien ; < 0,5 : lien modéré ; sinon lien fort.
On compare aussi la moyenne de Y les jours où X est au-dessus de sa médiane et ceux où il est en dessous, pour formuler une phrase concrète.
⚠️ Corrélation ne veut pas dire causalité.

## Questions probables en soutenance

- **Différence entre `@Input` et un service partagé ?** `@Input` passe des données d'un parent à son enfant direct ; un service (singleton `providedIn: 'root'`) partage un état entre des composants sans lien.
- **Pourquoi des Signals plutôt qu'un `BehaviorSubject` ?** Plus simple à lire (`trackers()`), dérivations avec `computed()` sans `pipe`/`map`, pas d'abonnement à gérer, et c'est la direction officielle d'Angular.
- **Que se passe-t-il quand le jeton expire ?** L'API répond 401, `errorInterceptor` déconnecte l'utilisateur et le redirige vers `/login`. `authGuard` vérifie aussi la date `exp` du jeton avant d'ouvrir une page.
- **Comment empêche-t-on deux saisies le même jour ?** Contrainte d'unicité en base (`tracker_id`, `entry_date`), vérification dans `EntryService` (409 Conflict) et, côté front, le formulaire met à jour la saisie existante au lieu d'en créer une nouvelle.
- **Pourquoi un build Docker multi-étapes ?** L'image finale ne contient que Nginx et les fichiers compilés (quelques dizaines de Mo), sans Node ni le code source.
- **Pourquoi `.env.example` ?** Il documente les variables nécessaires sans publier de secrets ; le vrai `.env` est ignoré par Git.
