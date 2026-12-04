# Kol-Youm (كل يوم, « chaque jour ») — suivi d'habitudes quotidiennes

Application web qui aide à suivre ce qui compte au quotidien : eau bue, heures de sommeil, heures d'étude, temps d'écran, pages lues… ou n'importe quel suivi personnalisé.
L'utilisateur saisit ses valeurs chaque jour. L'application dessine l'évolution sur 7 jours, 30 jours, 3 mois ou 1 an, calcule des statistiques et affiche des conseils adaptés.

> Projet individuel — module Développement Angular (ICE4)

---

## Fonctionnalités

- **Comptes utilisateurs** : inscription, connexion (JWT), pages protégées.
- **Suivis recommandés** (eau, sommeil, étude, calories, pas, sport, lecture, méditation, écran, café) ou **personnalisés** (nom, unité, icône, couleur).
- **Objectif quotidien** de deux types : « au moins » (ex. 2 L d'eau) ou « au plus » (ex. 3 h d'écran).
- **Tableau de bord** : progression du jour, ajout rapide en un clic (+0,25 L, +30 min…), série en cours 🔥, 7 derniers jours.
- **Page de détail** : graphique (jour, semaine ou mois), statistiques (moyenne, taux de réussite, meilleur jour, évolution vs période précédente), calendrier façon GitHub, moyenne par jour de la semaine, historique modifiable.
- **Conseils automatiques** : séries, progression ou baisse, meilleur jour de la semaine, astuces par catégorie.
- **Analyses** : récapitulatif de la semaine pour tous les suivis et recherche de liens entre deux habitudes (corrélation, nuage de points et phrase d'interprétation), avec les deux courbes superposées sur le même repère (valeurs réelles sur deux axes, ou en % de l'objectif).
- Mode clair et sombre, interface responsive (mobile).

## Stack technique

| Partie | Technologies |
|---|---|
| Frontend | Angular 16 (composants standalone, Signals, formulaires réactifs), Chart.js |
| Backend | Spring Boot 3.3 (Java 17), Spring Data JPA, Spring Security + JWT, Bean Validation |
| Documentation API | springdoc-openapi / Swagger UI |
| Base de données | PostgreSQL 16 |
| Déploiement | Docker, Docker Compose, Nginx |

## Lancer le projet

### Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (ou Docker Engine + Docker Compose v2)
- Ports libres : `4200` (application), `8080` (API)

### Commande unique

```bash
cp .env.example .env      # facultatif : des valeurs par défaut existent
docker compose up --build
```

Le premier lancement prend quelques minutes (téléchargement des dépendances Maven et npm).

### URL d'accès

| Service | URL |
|---|---|
| Application Angular | http://localhost:4200 |
| Swagger UI | http://localhost:8080/swagger |
| Spécification OpenAPI (JSON) | http://localhost:8080/api-docs |

### Compte de démonstration

`demo@kolyoum.app` / `Demo1234` (4 suivis et 60 jours de données). Le bouton « Utiliser le compte de démonstration » de la page de connexion remplit les champs.

Pour arrêter : `docker compose down` (ajouter `-v` pour effacer aussi la base de données).

## Documentation de l'API (Swagger UI)

![Swagger UI - Authentification et modèles](docs/swagger-ui.png)

![Swagger UI - Suivis](docs/swagger-suivis.png)

![Swagger UI - Saisies](docs/swagger-saisies.png)

Pour tester un endpoint protégé dans Swagger UI : appeler `POST /api/auth/login`, copier le `token`, cliquer sur **Authorize** et le coller.

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Créer un compte |
| POST | `/api/auth/login` | Se connecter (renvoie un JWT) |
| GET | `/api/auth/me` | Utilisateur connecté |
| GET | `/api/templates` | Modèles de suivis recommandés |
| GET | `/api/trackers` | Lister mes suivis |
| GET | `/api/trackers/{id}` | Obtenir un suivi |
| POST | `/api/trackers` | Créer un suivi |
| PUT | `/api/trackers/{id}` | Modifier un suivi |
| DELETE | `/api/trackers/{id}` | Supprimer un suivi (et ses saisies) |
| GET | `/api/trackers/{trackerId}/entries?from=&to=` | Saisies d'un suivi |
| POST | `/api/trackers/{trackerId}/entries` | Ajouter une saisie |
| GET | `/api/entries?from=&to=` | Toutes mes saisies sur une période |
| GET | `/api/entries/{id}` | Obtenir une saisie |
| PUT | `/api/entries/{id}` | Modifier une saisie |
| DELETE | `/api/entries/{id}` | Supprimer une saisie |

Entités avec CRUD complet : **Suivi** (`Tracker`) et **Saisie** (`Entry`), plus `User` et `TrackerTemplate`.

## Principes Angular mis en œuvre

| Exigence | Où dans le code |
|---|---|
| Composants réutilisables `@Input` / `@Output` | `TrackerCardComponent`, `TrackerFormComponent`, `EntryFormComponent`, `EntryListComponent`, `ChartComponent`, `HeatmapComponent`, `ConfirmDialogComponent`, `StatCardComponent` |
| Directives structurelles | `*ngIf`, `*ngFor` dans tous les templates |
| Pipes personnalisés | `UnitValuePipe` (`7.5 h` → « 7 h 30 »), `RelativeDatePipe` (« Aujourd'hui », « Hier »…) |
| Directive personnalisée | `GoalStatusDirective` (`[appGoalStatus]`, colore selon l'objectif) |
| Services et injection de dépendances | `core/services/` : `TrackerService`, `EntryService`, `StatsService`, `AdviceService`, `AuthService`… |
| Routage et paramètres de route | `app.routes.ts` (lazy loading), `/trackers/:id` lu via `ActivatedRoute` dans `TrackerDetailComponent` et `TrackerEditComponent` |
| Formulaires réactifs et validateurs personnalisés | `shared/validators/custom-validators.ts` : `strongPasswordValidator`, `matchFieldsValidator`, `notInFutureValidator`, `goalConsistencyValidator` |
| HttpClient (CRUD complet) | `TrackerService`, `EntryService` |
| Gestion d'état avec Signals | `signal`, `computed`, `effect`, `toSignal` dans les services et les pages |
| Tests unitaires | `*.spec.ts` : 3 services, 1 composant, 1 pipe, les validateurs |
| **Bonus** : Guards | `core/guards/auth.guards.ts` (`authGuard`, `guestGuard`) |
| **Bonus** : Interceptors | `core/interceptors/` (ajout du jeton, gestion centralisée des erreurs) |

## Développement sans Docker

```bash
# Base de données seule
docker compose up db

# API (Java 17 + Maven)
cd backend
mvn spring-boot:run            # http://localhost:8080/swagger

# Frontend (Node 18)
cd frontend
npm install
npm start                      # http://localhost:4200 (proxy /api -> localhost:8080)
```

## Tests

```bash
cd frontend
npm test            # mode interactif (Chrome)
npm run test:ci     # une seule exécution, Chrome headless

cd backend
mvn test            # tests JUnit / Mockito du service des saisies
```

## Structure du dépôt

```
├── README.md
├── docker-compose.yml
├── .env.example
├── frontend/            Angular 16 + Dockerfile (Node -> Nginx) + nginx.conf
│   └── src/app/
│       ├── core/        modèles, services, guards, interceptors, utilitaires
│       ├── shared/      composants, pipes, directive et validateurs réutilisables
│       └── features/    pages : auth, dashboard, trackers, insights
├── backend/             Spring Boot + Dockerfile
│   └── src/main/java/com/kolyoum/api/
│       ├── controller/  endpoints REST documentés (Swagger)
│       ├── service/     logique métier
│       ├── repository/  accès aux données (Spring Data JPA)
│       ├── model/       entités JPA
│       ├── dto/         objets échangés avec le front
│       ├── security/    JWT
│       ├── config/      sécurité, OpenAPI, données initiales
│       └── exception/   gestion centralisée des erreurs
├── docs/                architecture, Kanban, plan Git
├── rapport/             rapport PDF
└── presentation/        support de soutenance
```

## Sources et outils

- Documentation Angular : https://v16.angular.io/docs
- Chart.js : https://www.chartjs.org/docs/latest/
- Spring Boot : https://docs.spring.io/spring-boot/
- springdoc-openapi : https://springdoc.org/
- JJWT (jetons JWT) : https://github.com/jwtk/jjwt
- Coefficient de corrélation de Pearson : https://fr.wikipedia.org/wiki/Corrélation_(statistiques)
- Assistant IA (Claude, Anthropic) : aide à la conception et à l'écriture du code, relu et compris par l'auteur
