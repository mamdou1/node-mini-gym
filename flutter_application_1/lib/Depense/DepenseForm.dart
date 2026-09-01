import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';

class DepenseForm extends StatefulWidget {
  final Map<String, dynamic>? depense;

  const DepenseForm({super.key, this.depense});

  @override
  State<DepenseForm> createState() => _DepenseFormState();
}

class _DepenseFormState extends State<DepenseForm> {
  final _formKey = GlobalKey<FormState>();
  final _descriptionController = TextEditingController();

  int? _selectedType;
  int? _selectedModePaiement;
  double? _montant;

  List<dynamic> _types = [];
  List<dynamic> _modesPaiement = [];
  bool _isLoading = true;
  bool _isSubmitting = false;

  @override
  void initState() {
    super.initState();
    _loadData();
    if (widget.depense != null) {
      _populateFields();
    }
  }

  void _populateFields() {
    _descriptionController.text = widget.depense!['description'] ?? '';
    _selectedType = widget.depense!['type_id'];
    _selectedModePaiement = widget.depense!['mode_paiement_id'];
    _montant = widget.depense!['montant']?.toDouble();
  }

  Future<void> _loadData() async {
    try {
      final [typesResponse, modesResponse] = await Future.wait([
        ApiService().get(ApiEndpoints.types),
        ApiService().get(ApiEndpoints.modesPaiement),
      ]);

      if (typesResponse.statusCode == 200) {
        final typesData = jsonDecode(typesResponse.body);
        setState(() {
          _types = typesData['types'] ?? [];
        });
      }

      if (modesResponse.statusCode == 200) {
        final modesData = jsonDecode(modesResponse.body);
        setState(() {
          _modesPaiement = modesData['modes'] ?? [];
        });
      }

      setState(() => _isLoading = false);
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
      'type': _selectedType,
      'mode_paiement': _selectedModePaiement,
      'description': _descriptionController.text.trim(),
      'montant': _montant,
    };

    try {
      final response = await ApiService().post(ApiEndpoints.depenses, body);

      if (response.statusCode == 201) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Dépense enregistrée avec succès')),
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
          widget.depense == null ? 'Nouvelle dépense' : 'Modifier dépense',
        ),
        backgroundColor: Colors.red.shade700,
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
                    DropdownButtonFormField<int>(
                      decoration: const InputDecoration(
                        labelText: 'Type de dépense',
                        border: OutlineInputBorder(),
                        prefixIcon: Icon(Icons.category),
                      ),
                      value: _selectedType,
                      items: _types
                          .map(
                            (t) => DropdownMenuItem<int>(
                              value: t['id'] as int,
                              child: Text(t['nom']),
                            ),
                          )
                          .toList(),
                      onChanged: (value) =>
                          setState(() => _selectedType = value),
                      validator: (value) =>
                          value == null ? 'Type de dépense requis' : null,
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
                      controller: _descriptionController,
                      decoration: const InputDecoration(
                        labelText: 'Description (optionnelle)',
                        border: OutlineInputBorder(),
                        prefixIcon: Icon(Icons.description),
                      ),
                      maxLines: 3,
                    ),
                    const SizedBox(height: 16),

                    TextFormField(
                      decoration: const InputDecoration(
                        labelText: 'Montant (FCFA)',
                        border: OutlineInputBorder(),
                        prefixIcon: Icon(Icons.money_off),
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
                        backgroundColor: Colors.red.shade700,
                      ),
                      child: _isSubmitting
                          ? const CircularProgressIndicator()
                          : const Text(
                              'Enregistrer la dépense',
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
