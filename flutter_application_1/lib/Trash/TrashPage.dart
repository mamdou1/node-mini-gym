import 'dart:convert';
import 'package:flutter/material.dart';
import '../Api/ApiService.dart';
import '../Api/Endpoint.dart';
import '../components/GymHeaderActions.dart';
import '../components/GymMoreMenu.dart';
import '../components/GymNotificationBell.dart';

class TrashPage extends StatefulWidget {
  const TrashPage({super.key});

  @override
  State<TrashPage> createState() => _TrashPageState();
}

class _TrashPageState extends State<TrashPage> {
  List<dynamic> _items = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final response = await ApiService().get(ApiEndpoints.trash);
      if (!mounted) return;
      if (response.statusCode == 200) {
        _items = jsonDecode(response.body);
      } else {
        _showMessage(_responseMessage(response));
      }
    } catch (error) {
      if (mounted) _showMessage('Impossible de charger la corbeille : $error');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<bool> _confirm(String title, String message) async {
    return await showDialog<bool>(
          context: context,
          builder: (context) => AlertDialog(
            title: Text(title),
            content: Text(message),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(context, false),
                child: const Text('Annuler'),
              ),
              FilledButton(
                onPressed: () => Navigator.pop(context, true),
                child: const Text('Confirmer'),
              ),
            ],
          ),
        ) ??
        false;
  }

  Future<void> _restore(Map<String, dynamic> item) async {
    final confirmed = await _confirm(
      'Restaurer l’élément',
      'Voulez-vous restaurer « ${item['label']} » ?',
    );
    if (!confirmed) return;
    final response = await ApiService().patch(
      ApiEndpoints.restoreTrash(item['id'] as int),
      {},
    );
    if (!mounted) return;
    _showMessage(_responseMessage(response));
    if (response.statusCode == 200) await _load();
  }

  Future<void> _deleteForever(Map<String, dynamic> item) async {
    final confirmed = await _confirm(
      'Suppression définitive',
      'Supprimer définitivement « ${item['label']} » ? Cette action est irréversible.',
    );
    if (!confirmed) return;
    final response = await ApiService().delete(
      ApiEndpoints.deleteTrashForever(item['id'] as int),
    );
    if (!mounted) return;
    _showMessage(_responseMessage(response));
    if (response.statusCode == 200) await _load();
  }

  Future<void> _emptyTrash() async {
    final confirmed = await _confirm(
      'Vider la corbeille',
      'Supprimer définitivement tous les éléments de la corbeille ? Cette action est irréversible.',
    );
    if (!confirmed) return;
    final response = await ApiService().delete(ApiEndpoints.trash);
    if (!mounted) return;
    _showMessage(_responseMessage(response));
    if (response.statusCode == 200) await _load();
  }

  String _responseMessage(dynamic response) {
    try {
      final body = jsonDecode(response.body);
      return body['message'] ?? 'Opération terminée.';
    } catch (_) {
      return response.statusCode == 200
          ? 'Opération terminée.'
          : 'Une erreur est survenue (${response.statusCode}).';
    }
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(
      context,
    ).showSnackBar(SnackBar(content: Text(message)));
  }

  String _typeLabel(String type) {
    const labels = {
      'USER': 'Utilisateur',
      'GYM': 'Salle',
      'ABONNEMENT': 'Abonnement',
      'DEPENSE': 'Dépense',
      'REVENU': 'Revenu',
      'NOTIFICATION': 'Notification',
    };
    return labels[type] ?? type;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const GymHeaderActions(),
        actions: const [
          GymNotificationBell(),
          SizedBox(width: 8),
          GymMoreMenu(),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  Row(
                    children: [
                      const Expanded(
                        child: Text(
                          'Corbeille',
                          style: TextStyle(
                            fontSize: 24,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      OutlinedButton.icon(
                        onPressed: _items.isEmpty ? null : _emptyTrash,
                        icon: const Icon(Icons.delete_sweep),
                        label: const Text('Vider'),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  if (_items.isEmpty)
                    const Padding(
                      padding: EdgeInsets.only(top: 120),
                      child: Center(child: Text('La corbeille est vide.')),
                    )
                  else
                    ..._items.map((raw) {
                      final item = Map<String, dynamic>.from(raw);
                      return Card(
                        child: ListTile(
                          leading: const CircleAvatar(
                            child: Icon(Icons.delete_outline),
                          ),
                          title: Text(item['label'] ?? 'Élément supprimé'),
                          subtitle: Text(_typeLabel(item['entity_type'] ?? '')),
                          trailing: PopupMenuButton<String>(
                            onSelected: (value) {
                              if (value == 'restore') _restore(item);
                              if (value == 'delete') _deleteForever(item);
                            },
                            itemBuilder: (_) => const [
                              PopupMenuItem(
                                value: 'restore',
                                child: ListTile(
                                  leading: Icon(Icons.restore),
                                  title: Text('Restaurer'),
                                ),
                              ),
                              PopupMenuItem(
                                value: 'delete',
                                child: ListTile(
                                  leading: Icon(Icons.delete_forever),
                                  title: Text('Supprimer définitivement'),
                                ),
                              ),
                            ],
                          ),
                        ),
                      );
                    }),
                ],
              ),
            ),
    );
  }
}
