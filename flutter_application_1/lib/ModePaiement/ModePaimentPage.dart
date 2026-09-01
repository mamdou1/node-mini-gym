import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';

class ModePaiementPage extends StatefulWidget {
  const ModePaiementPage({super.key});

  @override
  State<ModePaiementPage> createState() => _ModePaiementPageState();
}

class _ModePaiementPageState extends State<ModePaiementPage> {
  List<dynamic> _modes = [];
  bool _isLoading = true;
  String? _error;
  final _nomController = TextEditingController();
  bool _isAdding = false;

  @override
  void initState() {
    super.initState();
    _fetchModes();
  }

  Future<void> _fetchModes() async {
    setState(() => _isLoading = true);

    try {
      final response = await ApiService().get(ApiEndpoints.modesPaiement);

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        setState(() {
          _modes = data['modes'] ?? [];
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

  Future<void> _addMode() async {
    if (_nomController.text.trim().isEmpty) return;

    setState(() => _isAdding = true);

    try {
      final response = await ApiService().post(ApiEndpoints.modesPaiement, {
        'nom': _nomController.text.trim(),
      });

      if (response.statusCode == 201) {
        _nomController.clear();
        _fetchModes();
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Mode de paiement ajouté')),
        );
      } else {
        final error = jsonDecode(response.body);
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text(error['message'] ?? 'Erreur')));
      }
    } catch (e) {
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('Erreur: $e')));
    } finally {
      if (mounted) setState(() => _isAdding = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Modes de paiement'),
        backgroundColor: Colors.indigo.shade700,
        foregroundColor: Colors.white,
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? Center(child: Text(_error!))
          : Column(
              children: [
                _buildAddForm(),
                Expanded(
                  child: _modes.isEmpty
                      ? const Center(child: Text('Aucun mode de paiement'))
                      : ListView.builder(
                          padding: const EdgeInsets.all(12),
                          itemCount: _modes.length,
                          itemBuilder: (context, index) {
                            final mode = _modes[index];
                            return Card(
                              child: ListTile(
                                leading: CircleAvatar(
                                  backgroundColor: Colors.indigo.shade100,
                                  child: Icon(
                                    Icons.payment,
                                    color: Colors.indigo.shade700,
                                  ),
                                ),
                                title: Text(mode['nom']),
                                subtitle: Text('ID: ${mode['id']}'),
                              ),
                            );
                          },
                        ),
                ),
              ],
            ),
    );
  }

  Widget _buildAddForm() {
    return Container(
      padding: const EdgeInsets.all(16),
      color: Colors.grey.shade50,
      child: Row(
        children: [
          Expanded(
            child: TextField(
              controller: _nomController,
              decoration: const InputDecoration(
                hintText: 'Nouveau mode de paiement',
                border: OutlineInputBorder(),
                contentPadding: EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 8,
                ),
              ),
            ),
          ),
          const SizedBox(width: 8),
          ElevatedButton(
            onPressed: _isAdding ? null : _addMode,
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.indigo.shade700,
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
            ),
            child: _isAdding
                ? const SizedBox(
                    width: 20,
                    height: 20,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : const Text('Ajouter'),
          ),
        ],
      ),
    );
  }
}
