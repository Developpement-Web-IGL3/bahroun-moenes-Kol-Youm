# Plan Git : branches, commits et Pull Requests

Ce plan découpe le projet en **branches de fonctionnalité**, dans un ordre où le projet compile à chaque étape.
Pour chaque étape : créer la branche, ajouter les fichiers indiqués (en les lisant et en les comprenant), faire 2 à 4 commits, ouvrir une Pull Request vers `main`, la fusionner, puis passer à la suivante.

> Étalez les étapes sur plusieurs jours ou semaines : le prof évalue la **régularité** des commits.

## Commandes de base (à chaque étape)

```bash
git checkout main
git pull
git checkout -b feature/nom-de-la-branche
# ... ajout / modification des fichiers ...
git add <fichiers>
git commit -m "feat(...): message clair"
git push -u origin feature/nom-de-la-branche
# Puis sur GitHub : « Compare & pull request » -> relire -> « Merge » -> supprimer la branche
```

Convention de messages : `feat:` (fonctionnalité), `fix:` (correction), `docs:`, `test:`, `chore:` (configuration), `style:`.

---

## Étapes

### 0. `main` : dépôt initial
- `README.md` (version courte), `.gitignore`, `.env.example`, dossiers `docs/`, `rapport/`, `presentation/` (avec un `.gitkeep`)
- `chore: structure initiale du dépôt`

### 1. `feature/backend-setup`
- `backend/pom.xml`, `backend/src/main/resources/application.yml`, `KolYoumApplication.java`, `backend/.gitignore`
- `chore(backend): initialisation Spring Boot`

### 2. `feature/backend-entities`
- `model/` (Role, GoalType, User, Tracker, Entry, TrackerTemplate), `repository/`
- `config/DataSeeder.java`
- Commits : `feat(backend): entités JPA`, `feat(backend): repositories`, `feat(backend): données initiales (modèles + compte démo)`

### 3. `feature/backend-dto-errors`
- `dto/` (AuthDtos, TrackerDtos, EntryDtos, ErrorResponse), `exception/`, `service/Mappers.java`
- `feat(backend): DTO et gestion centralisée des erreurs`

### 4. `feature/backend-auth`
- `security/` (JwtService, JwtAuthFilter), `config/ApplicationConfig.java`, `config/SecurityConfig.java`
- `service/AuthService.java`, `controller/AuthController.java`
- `feat(backend): authentification JWT`

### 5. `feature/backend-trackers`
- `service/TrackerService.java`, `controller/TrackerController.java`, `controller/TemplateController.java`
- `feat(backend): CRUD des suivis et modèles recommandés`

### 6. `feature/backend-entries`
- `service/EntryService.java`, `controller/EntryController.java`, `src/test/.../EntryServiceTest.java`
- `feat(backend): CRUD des saisies`, `test(backend): tests du service des saisies`

### 7. `feature/swagger`
- `config/OpenApiConfig.java` ; capture d'écran de Swagger UI dans `docs/swagger-ui.png`
- `docs(api): documentation OpenAPI / Swagger UI`

### 8. `feature/frontend-setup`
- Projet Angular (`ng new`) : `package.json`, `angular.json`, `tsconfig*.json`, `proxy.conf.json`, `src/index.html`, `src/main.ts`, `src/styles.scss`
- `src/app/app.config.ts`, `app.component.*`, `app.routes.ts` (au début seulement la route `**`)
- `core/services/theme.service.ts`, `core/services/notification.service.ts`, `shared/components/toast-container.component.ts`
- `chore(frontend): initialisation Angular 16`, `style(frontend): thème clair / sombre`

### 9. `feature/frontend-core`
- `core/api.config.ts`, `core/models/`, `core/utils/`, `core/services/` (tracker, entry, template, auth), `core/interceptors/`, `core/guards/`
- `feat(frontend): modèles et services HTTP avec Signals`, `feat(frontend): intercepteurs et guards`

### 10. `feature/auth-pages`
- `shared/validators/custom-validators.ts`, `features/auth/` ; routes `login` et `register` dans `app.routes.ts`
- `feat(frontend): pages de connexion et d'inscription`

### 11. `feature/trackers-crud`
- `shared/pipes/unit-value.pipe.ts`, `shared/components/confirm-dialog.component.ts`
- `features/trackers/tracker-form.*`, `tracker-new.*`, `tracker-edit.component.ts` ; routes `trackers/new` et `trackers/:id/edit`
- `feat(frontend): création et modification des suivis`

### 12. `feature/dashboard`
- `shared/components/progress-bar.component.ts`, `empty-state.component.ts`, `shared/directives/goal-status.directive.ts`
- `core/services/stats.service.ts` (au moins `isGoalMet` et `currentStreak`)
- `features/dashboard/` ; route `dashboard`
- `feat(frontend): tableau de bord et ajout rapide`

### 13. `feature/tracker-detail`
- `shared/components/chart.component.ts`, `heatmap.component.ts`, `stat-card.component.ts`, `shared/pipes/relative-date.pipe.ts`
- `core/services/advice.service.ts` (+ reste de `stats.service.ts`)
- `features/trackers/tracker-detail.*`, `entry-form.*`, `entry-list.component.ts` ; route `trackers/:id`
- Commits : `feat(frontend): graphique d'évolution`, `feat(frontend): statistiques et conseils`, `feat(frontend): saisies et historique`

### 14. `feature/insights`
- `features/insights/`, `features/not-found/` ; routes correspondantes
- `feat(frontend): page d'analyses (corrélations)`

### 15. `feature/tests`
- `karma.conf.js`, script `test:ci`, tous les `*.spec.ts`
- `test(frontend): tests des services, du pipe, des validateurs et de TrackerCard`

### 16. `feature/docker`
- `backend/Dockerfile`, `backend/.dockerignore`, `frontend/Dockerfile`, `frontend/.dockerignore`, `frontend/nginx.conf`, `docker-compose.yml`
- `chore(docker): conteneurisation frontend, API et base de données`

### 17. `docs/readme-rapport`
- `README.md` complet, `docs/`, rapport PDF, support de présentation
- `docs: README, rapport et présentation`

---

## Conseils

- Avant chaque commit : `npm run build` (frontend) ou `mvn package` (backend) pour vérifier que tout compile.
- Ne committez jamais le fichier `.env`.
- Une Pull Request = une fonctionnalité. Mettez dans la description ce qui a été fait et liez l'Issue correspondante (`Closes #12`).
