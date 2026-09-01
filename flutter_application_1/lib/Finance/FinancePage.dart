import 'package:flutter/material.dart';
import '../components/AppBottomNavigation.dart';
import '../components/GymHeaderActions.dart';
import '../components/GymMoreMenu.dart';
import '../components/GymNotificationBell.dart';

class FinancePage extends StatelessWidget {
  const FinancePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const GymHeaderActions(),
        backgroundColor: const Color(0xFF9C27B0),
        foregroundColor: Colors.white,
        actions: const [
          GymNotificationBell(),
          SizedBox(width: 8),
          GymMoreMenu(),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: ListTile(
              leading: const Icon(Icons.trending_up, color: Color(0xFF9C27B0)),
              title: const Text('Revenus'),
              subtitle: const Text('Consulter et enregistrer les revenus'),
              trailing: const Icon(Icons.chevron_right),
              onTap: () => Navigator.pushNamed(context, '/revenus'),
            ),
          ),
          Card(
            child: ListTile(
              leading: const Icon(
                Icons.trending_down,
                color: Color(0xFF9C27B0),
              ),
              title: const Text('Dépenses'),
              subtitle: const Text('Consulter et enregistrer les dépenses'),
              trailing: const Icon(Icons.chevron_right),
              onTap: () => Navigator.pushNamed(context, '/depenses'),
            ),
          ),
        ],
      ),
      bottomNavigationBar: const AppBottomNavigation(currentIndex: 4),
    );
  }
}
