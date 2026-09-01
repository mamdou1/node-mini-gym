import 'package:flutter/material.dart';
import 'dart:convert';
import '../Api/ApiService.dart';
import '../Api/Endpoint.dart';
import '../User/UserForm.dart';

class GymMoreMenu extends StatelessWidget {
  const GymMoreMenu({super.key});

  @override
  Widget build(BuildContext context) {
    return PopupMenuButton<String>(
      tooltip: 'Plus',
      icon: const Icon(Icons.more_vert),
      onSelected: (value) async {
        if (value == 'edit_profile') {
          final response = await ApiService().get(ApiEndpoints.userMe);
          if (!context.mounted) return;
          if (response.statusCode == 200) {
            await Navigator.push(
              context,
              MaterialPageRoute(
                builder: (_) => UserForm(
                  user: Map<String, dynamic>.from(jsonDecode(response.body)),
                  isSelfProfile: true,
                ),
              ),
            );
          } else {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('Impossible de charger le profil')),
            );
          }
        } else if (value == 'trash') {
          await Navigator.pushNamed(context, '/trash');
        } else if (value == 'change_password') {
          await Navigator.pushNamed(context, '/change-password');
        } else if (value == 'logout') {
          await ApiService().clearTokens();
          if (!context.mounted) return;
          Navigator.pushNamedAndRemoveUntil(context, '/login', (_) => false);
        }
      },
      itemBuilder: (context) => const [
        PopupMenuItem(
          value: 'edit_profile',
          child: ListTile(
            leading: Icon(Icons.person_outline),
            title: Text('Modifier mon profil'),
          ),
        ),
        PopupMenuItem(
          value: 'trash',
          child: ListTile(
            leading: Icon(Icons.delete_outline),
            title: Text('Corbeille'),
          ),
        ),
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
