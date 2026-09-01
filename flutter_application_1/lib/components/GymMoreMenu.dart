import 'package:flutter/material.dart';
import '../Api/ApiService.dart';

class GymMoreMenu extends StatelessWidget {
  const GymMoreMenu({super.key});

  @override
  Widget build(BuildContext context) {
    return PopupMenuButton<String>(
      tooltip: 'Plus',
      icon: const Icon(Icons.more_vert),
      onSelected: (value) async {
        if (value == 'change_password') {
          await Navigator.pushNamed(context, '/change-password');
        } else if (value == 'logout') {
          await ApiService().clearTokens();
          if (!context.mounted) return;
          Navigator.pushNamedAndRemoveUntil(context, '/login', (_) => false);
        }
      },
      itemBuilder: (context) => const [
        PopupMenuItem(
          value: 'change_password',
          child: ListTile(
            leading: Icon(Icons.lock_outline),
            title: Text('Changer le mot de passe'),
          ),
        ),
        PopupMenuItem(
          value: 'logout',
          child: ListTile(
            leading: Icon(Icons.logout),
            title: Text('Déconnexion'),
          ),
        ),
      ],
    );
  }
}
