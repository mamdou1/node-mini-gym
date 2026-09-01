import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';
import 'GymForm.dart';

class GymPage extends StatefulWidget {
  const GymPage({super.key});

  @override
  State<GymPage> createState() => _GymPageState();
}

class _GymPageState extends State<GymPage> {
  List<dynamic> _gyms = [];
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _fetchGyms();
  }

  Future<void> _fetchGyms() async {
    setState(() => _isLoading = true);

    try {
      final response = await ApiService().get(ApiEndpoints.gyms);

      if (response.statusCode == 200) {
        setState(() {
          _gyms = jsonDecode(response.body);
          _isLoading = false;
        });
      } else {
        setState(() {
          _error = 'Erreur lors du chargement';
          _isLoading = false;
        });
      }
    } catch (e) {
      setState(() {
        _error = 'Erreur: $e';
        _isLoading = false;
      });
    }
  }

  Future<void> _deleteGym(int id) async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Confirmation'),
        content: const Text('Voulez-vous vraiment supprimer cette salle ?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Non'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Oui'),
          ),
        ],
      ),
    );

    if (confirm != true) return;

    try {
      final response = await ApiService().delete('${ApiEndpoints.gyms}/$id');

      if (response.statusCode == 200) {
        _fetchGyms();
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(const SnackBar(content: Text('Salle supprimée')));
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Erreur lors de la suppression')),
        );
      }
    } catch (e) {
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('Erreur: $e')));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Salles'),
        backgroundColor: Colors.purple.shade700,
        foregroundColor: Colors.white,
        actions: [
          IconButton(icon: const Icon(Icons.refresh), onPressed: _fetchGyms),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () async {
          final result = await Navigator.push(
            context,
            MaterialPageRoute(builder: (context) => const GymForm()),
          );
          if (result == true) _fetchGyms();
        },
        child: const Icon(Icons.add),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? Center(child: Text(_error!))
          : _gyms.isEmpty
          ? const Center(child: Text('Aucune salle'))
          : ListView.builder(
              padding: const EdgeInsets.all(12),
              itemCount: _gyms.length,
              itemBuilder: (context, index) {
                final gym = _gyms[index];
                return Card(
                  margin: const EdgeInsets.only(bottom: 12),
                  child: ExpansionTile(
                    leading: CircleAvatar(
                      backgroundColor: Colors.purple.shade100,
                      child: const Icon(
                        Icons.fitness_center,
                        color: Colors.purple,
                      ),
                    ),
                    title: Text(
                      gym['nom'],
                      style: const TextStyle(fontWeight: FontWeight.bold),
                    ),
                    subtitle: Text(gym['adresse'] ?? ''),
                    trailing: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        IconButton(
                          icon: const Icon(Icons.edit, size: 20),
                          onPressed: () async {
                            final result = await Navigator.push(
                              context,
                              MaterialPageRoute(
                                builder: (context) => GymForm(gym: gym),
                              ),
                            );
                            if (result == true) _fetchGyms();
                          },
                        ),
                        IconButton(
                          icon: const Icon(
                            Icons.delete,
                            size: 20,
                            color: Colors.red,
                          ),
                          onPressed: () => _deleteGym(gym['id']),
                        ),
                      ],
                    ),
                    children: [
                      Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Employés',
                              style: TextStyle(fontWeight: FontWeight.bold),
                            ),
                            const Divider(),
                            if ((gym['users'] as List?)?.isEmpty ?? true)
                              const Text(
                                'Aucun employé',
                                style: TextStyle(color: Colors.grey),
                              )
                            else
                              ...(gym['users'] as List).map(
                                (user) => ListTile(
                                  leading: const Icon(Icons.person),
                                  title: Text(
                                    '${user['prenom']} ${user['nom']}',
                                  ),
                                  subtitle: Text(user['role']),
                                  trailing: Text(user['email']),
                                ),
                              ),
                          ],
                        ),
                      ),
                    ],
                  ),
                );
              },
            ),
    );
  }
}
