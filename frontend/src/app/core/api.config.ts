/**
 * Préfixe des appels à l'API.
 * - En développement, proxy.conf.json redirige /api vers http://localhost:8080.
 * - Dans Docker, Nginx redirige /api vers le conteneur "backend".
 * Le front n'a donc jamais besoin de connaître l'adresse réelle de l'API.
 */
export const API_URL = '/api';
