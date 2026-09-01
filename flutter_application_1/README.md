# Gym Manager — Frontend Flutter

Application Flutter permettant de piloter Gym Manager depuis Android, le Web ou Windows.

## Version

- Application : `1.0.0+1`
- Flutter testé : `3.47.2`
- Dart testé : `3.13.2`

## Installation

```powershell
flutter pub get
flutter doctor
flutter devices
```

Si Flutter n'est pas reconnu :

```powershell
$env:Path += ";C:\src\flutter\bin"
flutter --version
```

## Lancement sur le téléphone

Le backend doit être actif et le PC doit utiliser le même Wi-Fi que le téléphone.

```powershell
flutter run -d 089863329S004437 --dart-define=API_BASE_URL=http://192.168.1.7:5000/api
```

Ne pas mettre de crochets ou de lien Markdown autour de l'URL.

## Tests frontend

```text
test/
|-- widget_test.dart             splash et connexion
`-- bottom_navigation_test.dart  menu inférieur
```

```powershell
flutter analyze
flutter test
flutter test test/bottom_navigation_test.dart
flutter test --reporter expanded
```

## Construction Android

```powershell
flutter build apk --debug --dart-define=API_BASE_URL=http://192.168.1.7:5000/api
flutter build apk --release --dart-define=API_BASE_URL=http://ADRESSE_DU_SERVEUR/api
```

L'adresse de l'API est injectée avec `API_BASE_URL` et lue dans `lib/Api/Endpoint.dart`.

## Fonctionnalités

- connexion, inscription et réinitialisation du mot de passe ;
- tableau de bord et statistiques ;
- membres, pseudonymes et rôles ;
- abonnements, cotisations, revenus et dépenses ;
- nom de la salle, cloche et notifications ;
- menu inférieur persistant ;
- logo et thème violet Gym Manager.
