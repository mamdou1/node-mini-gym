import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_application_1/components/AppBottomNavigation.dart';

void main() {
  testWidgets('affiche les cinq destinations du menu inférieur', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(
          bottomNavigationBar: AppBottomNavigation(currentIndex: 0),
        ),
      ),
    );

    expect(find.text('Accueil'), findsOneWidget);
    expect(find.text('Membres'), findsOneWidget);
    expect(find.text('Abonnements'), findsOneWidget);
    expect(find.text('Cotisations'), findsOneWidget);
    expect(find.text('Finance'), findsOneWidget);
  });

  testWidgets('ne navigue pas quand la destination active est touchée', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(
          body: Text('Page active'),
          bottomNavigationBar: AppBottomNavigation(currentIndex: 0),
        ),
      ),
    );

    await tester.tap(find.text('Accueil'));
    await tester.pumpAndSettle();
    expect(find.text('Page active'), findsOneWidget);
  });
}
