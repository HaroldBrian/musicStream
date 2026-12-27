# MusicStream

Interface web de streaming musical, écrite avec Angular 20, TypeScript et RxJS.

## Fonctionnalités

- Lecteur audio : file d'attente, lecture aléatoire, répétition, volume
- Recherche avec délai de saisie, par texte ou par genre, et recherches récentes
- Favoris, playlists (création, modification, ajout et retrait de titres) et historique d'écoute
- Inscription et connexion par jeton JWT, pages réservées aux utilisateurs connectés

## Lancer le projet

Il faut Node.js 22 et une API compatible sur `http://localhost:5000/api`. Ce dépôt ne contient que l'interface.

```bash
npm install
npm start       # http://localhost:4200
npm test        # tests unitaires (Vitest)
npm run build   # version de production, qui appelle /api
```

L'adresse de l'API se change dans `src/environments/`.

## Organisation

```
src/app/
├── core/        services, garde de route, intercepteur HTTP
├── features/    une page par dossier, chargée à la demande
└── shared/      composants, modèles, pipes et utilitaires communs
```

## Choix techniques

- **État avec RxJS** : le lecteur, la session et les favoris sont des `BehaviorSubject` exposés en lecture seule.
- **Jeton JWT** : l'intercepteur ne l'envoie qu'à l'API, et ferme la session si elle répond 401.
- **Recherche** : `debounceTime` et `switchMap` évitent les appels inutiles et les réponses dans le désordre.
- **Lecteur testable** : Howler est créé par un jeton d'injection, remplacé dans les tests.

## API attendue

| Ressource | Appels |
| --- | --- |
| Session | `POST /auth/login`, `POST /auth/register` |
| Titres | `GET /songs`, `GET /songs/search`, `GET /songs/liked`, `POST /songs/:id/like`, `POST /songs/:id/play` |
| Playlists | `GET /playlists/my`, `/public`, `/followed`, puis `GET`, `POST`, `PUT` sur `/playlists` |

## Limites connues

- Les blocs « Fait pour vous » et « Genres préférés » affichent des exemples fixes.
- Les actions du compte (mot de passe, export, suppression) ne sont pas encore reliées à l'API.
