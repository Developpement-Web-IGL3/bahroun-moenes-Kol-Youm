# Kanban GitHub : projet et Issues

## Créer le projet

1. Dans le dépôt : onglet **Projects** → **Link a project** → **New project** → modèle **Board**.
2. Nom : `Suivi du projet - Kol-Youm`.
3. Colonnes (champ *Status*) : `📌 Backlog`, `📝 À faire`, `🔄 En cours`, `👀 En revue`, `✅ Terminé`.
4. Pour chaque ligne du tableau ci-dessous : **New issue**, renseigner le titre, la description, l'assigné (vous), une date limite (champ *Date* ajouté au projet) et des labels.

Déplacez les cartes au fil du travail : *En cours* quand la branche est créée, *En revue* quand la Pull Request est ouverte, *Terminé* après la fusion (`Closes #n` dans la PR ferme l'Issue automatiquement).

## Issues à créer

| # | Titre | Labels | Branche |
|---|---|---|---|
| 1 | Rédiger le cahier des charges | `documentation` | – |
| 2 | Réaliser les maquettes des écrans | `design` | – |
| 3 | Concevoir le modèle de données et les endpoints | `conception` | – |
| 4 | Initialiser l'API Spring Boot | `backend` | `feature/backend-setup` |
| 5 | Créer les entités JPA et les repositories | `backend` | `feature/backend-entities` |
| 6 | Mettre en place les DTO et la gestion des erreurs | `backend` | `feature/backend-dto-errors` |
| 7 | Authentification JWT (inscription, connexion) | `backend` `sécurité` | `feature/backend-auth` |
| 8 | CRUD des suivis + modèles recommandés | `backend` | `feature/backend-trackers` |
| 9 | CRUD des saisies | `backend` | `feature/backend-entries` |
| 10 | Documenter l'API avec Swagger UI | `backend` `documentation` | `feature/swagger` |
| 11 | Initialiser l'application Angular et le thème | `frontend` | `feature/frontend-setup` |
| 12 | Services HTTP, Signals, intercepteurs et guards | `frontend` | `feature/frontend-core` |
| 13 | Pages de connexion et d'inscription | `frontend` | `feature/auth-pages` |
| 14 | Création / modification / suppression des suivis | `frontend` | `feature/trackers-crud` |
| 15 | Tableau de bord et ajout rapide | `frontend` | `feature/dashboard` |
| 16 | Page de détail : graphiques, statistiques, conseils | `frontend` | `feature/tracker-detail` |
| 17 | Page d'analyses (corrélations) | `frontend` | `feature/insights` |
| 18 | Tests unitaires | `tests` | `feature/tests` |
| 19 | Conteneurisation Docker | `devops` | `feature/docker` |
| 20 | README et documentation | `documentation` | `docs/readme-rapport` |
| 21 | Rédiger le rapport | `documentation` | – |
| 22 | Préparer la soutenance | `soutenance` | – |

Modèle de description d'Issue :

```
## Objectif
...

## Tâches
- [ ] ...
- [ ] ...

## Critères de fin
- [ ] Compile / fonctionne
- [ ] Testé manuellement
```
