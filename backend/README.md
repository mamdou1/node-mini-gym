# Gym Manager — Backend

API REST construite avec Node.js, Express, Sequelize et MySQL.

## Version

- API : `1.0.0`
- Point d'entrée : `server.js`
- Port par défaut : `5000`
- Préfixe : `/api`

## Installation et lancement

Prérequis : Node.js 20+, npm et MySQL.

```powershell
Copy-Item .env.example .env
npm install
npm start
```

Mode développement :

```powershell
npm run dev
```

Ne jamais envoyer `.env` dans Git. `.env.example` sert de modèle sans secrets.

## Routes principales

| Ressource | Route |
|---|---|
| Authentification | `/api/auth` |
| Utilisateurs | `/api/user` |
| Salles | `/api/gym` |
| Abonnements | `/api/abonnement` |
| Cotisations | `/api/cotisation` |
| Revenus | `/api/revenu` |
| Dépenses | `/api/depense` |
| Notifications | `/api/notification` |
| Modes de paiement | `/api/mode-paiement` |
| Types | `/api/type` |

Les routes privées utilisent `Authorization: Bearer VOTRE_ACCESS_TOKEN`.

## Dossier de tests

```text
tests/
|-- api.smoke.test.js       API réelle et protection des routes
|-- auth.middleware.test.js middleware JWT
|-- cron.test.js            échéances et notifications
`-- token.utils.test.js     création et validation des jetons
```

Toute la suite, avec MySQL actif :

```powershell
npm test
```

Tests unitaires sans serveur HTTP :

```powershell
npm run test:unit
```

Test d'intégration API uniquement :

```powershell
npm run test:smoke
```

Mode surveillance et fichier unique :

```powershell
npm run test:watch
node --test tests/token.utils.test.js
```

Le moteur de test est intégré à Node.js. Les outils npm locaux peuvent être appelés avec `npx`, par exemple `npx nodemon server.js`.

## Cron et migration

Le cron s'exécute toutes les heures, traite les abonnements arrivant à échéance dans sept jours et crée les notifications correspondantes.

```powershell
npm run migrate:user-fields
```

Cette migration adapte le pseudonyme et les champs utilisateur optionnels. Sauvegarder une base de production avant migration.
