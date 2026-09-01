import 'package:flutter/material.dart';

class AppBottomNavigation extends StatelessWidget {
  static const _purple = Color(0xFF9C27B0);
  final int currentIndex;

  const AppBottomNavigation({super.key, required this.currentIndex});

  static const _routes = [
    '/dashboard',
    '/users',
    '/abonnements',
    '/cotisations',
    '/finance',
  ];

  @override
  Widget build(BuildContext context) {
    return BottomNavigationBar(
      type: BottomNavigationBarType.fixed,
      currentIndex: currentIndex,
      selectedItemColor: _purple,
      unselectedItemColor: Colors.grey,
      selectedLabelStyle: const TextStyle(fontWeight: FontWeight.w700),
      onTap: (index) {
        if (index == currentIndex) return;
        Navigator.pushNamedAndRemoveUntil(
          context,
          _routes[index],
          (_) => false,
        );
      },
      items: const [
        BottomNavigationBarItem(
          icon: Icon(Icons.home_rounded),
          label: 'Accueil',
        ),
        BottomNavigationBarItem(icon: Icon(Icons.people), label: 'Membres'),
        BottomNavigationBarItem(
          icon: Icon(Icons.fitness_center),
          label: 'Abonnements',
        ),
        BottomNavigationBarItem(
          icon: Icon(Icons.payment),
          label: 'Cotisations',
        ),
        BottomNavigationBarItem(
          icon: Icon(Icons.account_balance_wallet),
          label: 'Finance',
        ),
      ],
    );
  }
}
