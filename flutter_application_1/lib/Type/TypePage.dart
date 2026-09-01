import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';

class TypePage extends StatefulWidget {
  const TypePage({super.key});

  @override
  State<TypePage> createState() => _TypePageState();
}

class _TypePageState extends State<TypePage> {
  List<dynamic> _types = [];
  bool _isLoading = true;
  String? _error;
  final _nomController = TextEditingController();
  bool _isAdding = false;

  @override
  void initState() {
    super.initState();
    _fetchTypes();
  }

  Future<void> _fetchTypes() async {
    setState(() => _isLoading = true);

    try {
      final response = await ApiService().get(ApiEndpoints.types);

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        setState(() {
          _types = data['types'] ?? [];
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

  Future<void> _addType() async {
    if (_nomController.text.trim().isEmpty) return;

    setState(() => _isAdding = true);

    try {
      final response = await ApiService().post(ApiEndpoints.types, {
        'nom': _nomController.text.trim(),
      });

      if (response.statusCode == 201) {
        _nomController.clear();
        _fetchTypes();
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(const SnackBar(content: Text('Type de dépense ajouté')));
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
        title: const Text('Types de dépense'),
        backgroundColor: Colors.deepPurple.shade700,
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
                  child: _types.isEmpty
                      ? const Center(child: Text('Aucun type de dépense'))
                      : ListView.builder(
                          padding: const EdgeInsets.all(12),
                          itemCount: _types.length,
                          itemBuilder: (context, index) {
                            final type = _types[index];
                            return Card(
                              child: ListTile(
                                leading: CircleAvatar(
                                  backgroundColor: Colors.deepPurple.shade100,
                                  child: Icon(
                                    Icons.category,
                                    color: Colors.deepPurple.shade700,
                                  ),
                                ),
                                title: Text(type['nom']),
                                subtitle: Text('ID: ${type['id']}'),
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
                hintText: 'Nouveau type de dépense',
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
            onPressed: _isAdding ? null : _addType,
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.deepPurple.shade700,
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
