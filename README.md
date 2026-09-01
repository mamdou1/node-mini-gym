# Gym Manager

Gym Manager est une application mobile de gestion de salle de sport. Le projet regroupe une API Node.js/Express avec MySQL et une application Flutter destinée notamment aux téléphones Android.

## Version actuelle

- Projet : `1.0.0`
- Backend : `1.0.0`
- Application Flutter : `1.0.0+1`
- API locale : `http://ADRESSE_IP_DU_PC:5000/api`

## Fonctionnalités

- authentification et changement de mot de passe ;
- gestion des administrateurs, membres autorisés, coachs et membres ;
- nom de la salle visible dans le header ;
- gestion des abonnements, cotisations, revenus et dépenses ;
- tableau de bord et statistiques ;
- notifications d'abonnements bientôt expirés ou expirés ;
- navigation inférieure permanente.

## Arborescence

```text
node-mini-gym/
|-- backend/                 API Express et tests Node.js
|-- flutter_application_1/  application Flutter et tests widgets
`-- README.md                documentation générale
```

Voir aussi [`backend/README.md`](backend/README.md) et [`flutter_application_1/README.md`](flutter_application_1/README.md).

## Installation rapide

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm start
```

Dans un second terminal :

```powershell
cd flutter_application_1
flutter pub get
flutter devices
flutter run -d 089863329S004437 --dart-define=API_BASE_URL=http://192.168.1.7:5000/api
```

Le PC et le téléphone doivent utiliser le même Wi-Fi. Remplacer l'identifiant du téléphone et l'adresse IP si nécessaire.

## Tests

```powershell
cd backend
npm test

cd ..\flutter_application_1
flutter analyze
flutter test
```

Le test d'intégration backend utilise MySQL. Les tests unitaires seuls se lancent avec `npm run test:unit`.
