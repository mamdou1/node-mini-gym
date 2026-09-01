import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';

class RevenuForm extends StatefulWidget {
  final Map<String, dynamic>? revenu;

  const RevenuForm({super.key, this.revenu});

  @override
  State<RevenuForm> createState() => _RevenuFormState();
}

class _RevenuFormState extends State<RevenuForm> {
  final _formKey = GlobalKey<FormState>();
  final _titreController = TextEditingController();
  final _descriptionController = TextEditingController();

  int? _selectedModePaiement;
  double? _montant;

  List<dynamic> _modesPaiement = [];
  bool _isLoading = true;
  bool _isSubmitting = false;

  @override
  void initState() {
    super.initState();
    _loadData();
    if (widget.revenu != null) {
      _populateFields();
    }
  }

  void _populateFields() {
    _titreController.text = widget.revenu!['titre'] ?? '';
    _descriptionController.text = widget.revenu!['description'] ?? '';
    _selectedModePaiement = widget.revenu!['mode_paiement_id'];
    _montant = widget.revenu!['montant']?.toDouble();
  }

  Future<void> _loadData() async {
    try {
      final response = await ApiService().get(ApiEndpoints.modesPaiement);

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        setState(() {
          _modesPaiement = data['modes'] ?? [];
          _isLoading = false;
        });
      } else {
        setState(() => _isLoading = false);
      }
    } catch (e) {
      setState(() => _isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('Erreur: $e')));
      }
    }
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isSubmitting = true);

    final body = {
      'titre': _titreController.text.trim(),
      'description': _descriptionController.text.trim(),
      'mode_paiement': _selectedModePaiement,
      'montant': _montant,
    };

    try {
      final response = await ApiService().post(ApiEndpoints.revenus, body);

      if (response.statusCode == 201) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Revenu enregistré avec succès')),
          );
          Navigator.pop(context, true);
        }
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
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          widget.revenu == null ? 'Nouveau revenu' : 'Modifier revenu',
        ),
        backgroundColor: Colors.teal.shade700,
        foregroundColor: Colors.white,
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Form(
                key: _formKey,
                child: Column(
                  children: [
                    TextFormField(
                      controller: _titreController,
                      decoration: const InputDecoration(
                        labelText: 'Titre du revenu',
                        border: OutlineInputBorder(),
                        prefixIcon: Icon(Icons.title),
                      ),
                      validator: (value) => value == null || value.isEmpty
                          ? 'Titre requis'
                          : null,
                    ),
                    const SizedBox(height: 16),

                    TextFormField(
                      controller: _descriptionController,
                      decoration: const InputDecoration(
                        labelText: 'Description (optionnelle)',
                        border: OutlineInputBorder(),
                        prefixIcon: Icon(Icons.description),
                      ),
                      maxLines: 3,
                    ),
                    const SizedBox(height: 16),

                    DropdownButtonFormField<int>(
                      decoration: const InputDecoration(
                        labelText: 'Mode de paiement',
                        border: OutlineInputBorder(),
                        prefixIcon: Icon(Icons.payment),
                      ),
                      value: _selectedModePaiement,
                      items: _modesPaiement
                          .map(
                            (m) => DropdownMenuItem<int>(
                              value: m['id'] as int,
                              child: Text(m['nom']),
                            ),
                          )
                          .toList(),
                      onChanged: (value) =>
                          setState(() => _selectedModePaiement = value),
                      validator: (value) =>
                          value == null ? 'Mode de paiement requis' : null,
                    ),
                    const SizedBox(height: 16),

                    TextFormField(
                      decoration: const InputDecoration(
                        labelText: 'Montant (FCFA)',
                        border: OutlineInputBorder(),
                        prefixIcon: Icon(Icons.attach_money),
                        prefixText: 'FCFA ',
                      ),
                      keyboardType: TextInputType.number,
                      onChanged: (value) => _montant = double.tryParse(value),
                      validator: (value) =>
                          value == null ||
                              double.tryParse(value) == null ||
                              double.parse(value) <= 0
                          ? 'Montant valide requis'
                          : null,
                    ),
                    const SizedBox(height: 32),

                    ElevatedButton(
                      onPressed: _isSubmitting ? null : _submit,
                      style: ElevatedButton.styleFrom(
                        minimumSize: const Size(double.infinity, 50),
                        backgroundColor: Colors.teal.shade700,
                      ),
                      child: _isSubmitting
                          ? const CircularProgressIndicator()
                          : const Text(
                              'Enregistrer le revenu',
                              style: TextStyle(fontSize: 16),
                            ),
                    ),
                  ],
                ),
              ),
            ),
    );
  }
}
