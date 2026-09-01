import 'dart:convert';
import 'package:flutter/material.dart';
import '../Api/ApiService.dart';
import '../Api/Endpoint.dart';

class GymHeaderActions extends StatefulWidget {
  const GymHeaderActions({super.key});

  @override
  State<GymHeaderActions> createState() => _GymHeaderActionsState();
}

class _GymHeaderActionsState extends State<GymHeaderActions> {
  Map<String, dynamic>? _user;
  Map<String, dynamic>? _gym;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final response = await ApiService().get(ApiEndpoints.userMe);
      if (!mounted || response.statusCode != 200) return;
      _user = jsonDecode(response.body);
      final gyms = _user?['gyms'] as List<dynamic>? ?? [];
      _gym = gyms.isEmpty ? null : Map<String, dynamic>.from(gyms.first);
      setState(() {});
    } catch (_) {}
  }

  Future<void> _editGymName() async {
    if (_user?['role'] != 'ADMIN') return;
    var draftName = _gym?['nom']?.toString() ?? '';
    final name = await showDialog<String>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(
          _gym == null
              ? 'Ajouter le nom de la salle'
              : 'Modifier le nom de la salle',
        ),
        content: TextFormField(
          initialValue: draftName,
          autofocus: true,
          onChanged: (value) => draftName = value,
          decoration: const InputDecoration(
            labelText: 'Nom de la salle',
            border: OutlineInputBorder(),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Annuler'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, draftName.trim()),
            child: const Text('Enregistrer'),
          ),
        ],
      ),
    );
    if (name == null || name.isEmpty) return;

    final response = _gym == null
        ? await ApiService().post(ApiEndpoints.gyms, {
            'nom': name,
            'telephone': _user?['telephone'] ?? 'Non renseigné',
            'adresse': 'Non renseignée',
          })
        : await ApiService().put('${ApiEndpoints.gyms}/${_gym!['id']}', {
            'nom': name,
          });
    if (!mounted) return;
    if (response.statusCode == 200 || response.statusCode == 201) {
      await _load();
      return;
    }

    var message = 'Impossible d’enregistrer le nom de la salle';
    try {
      final data = jsonDecode(response.body);
      message = data['message'] ?? data['error'] ?? message;
    } catch (_) {}
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('$message (${response.statusCode})')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return TextButton.icon(
      onPressed: _user?['role'] == 'ADMIN' ? _editGymName : null,
      icon: const Icon(Icons.fitness_center, color: Colors.white, size: 18),
      label: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 180),
        child: Text(
          _gym?['nom'] ?? 'Ajouter salle',
          overflow: TextOverflow.ellipsis,
          style: const TextStyle(
            color: Colors.white,
            fontSize: 20,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
    );
  }
}
