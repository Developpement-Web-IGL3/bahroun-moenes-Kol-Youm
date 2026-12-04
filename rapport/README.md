# Rapport

Déposez ici le rapport final au format PDF (`rapport.pdf`).

## Plan suggéré

1. **Introduction** : contexte, problématique (garder de bonnes habitudes au quotidien), objectifs.
2. **Cahier des charges** : besoins fonctionnels (suivis, saisies, graphiques, statistiques, conseils) et non fonctionnels (sécurité, responsive, Docker).
3. **Conception**
   - Cas d'utilisation (s'inscrire, créer un suivi, saisir une valeur, consulter l'évolution, analyser)
   - Modèle de données (diagramme de classes : User, Tracker, Entry, TrackerTemplate)
   - Architecture (schéma Angular → Nginx → Spring Boot → PostgreSQL)
   - Maquettes des écrans
4. **Réalisation**
   - Backend : couches, sécurité JWT, validation, gestion des erreurs, Swagger (captures)
   - Frontend : un paragraphe par principe Angular (composants, directives/pipes, services, routage, formulaires, HttpClient, Signals, guards, intercepteurs) avec un extrait de code
   - Captures des écrans principaux
5. **Tests** : tests unitaires (services, composant, pipe, validateurs) et résultats.
6. **Déploiement** : Dockerfiles, docker-compose, variables d'environnement.
7. **Gestion de projet** : Kanban GitHub, branches, Pull Requests (captures).
8. **Bilan** : difficultés rencontrées, ce que j'ai appris, améliorations possibles (notifications de rappel, export CSV, badges, application mobile).
