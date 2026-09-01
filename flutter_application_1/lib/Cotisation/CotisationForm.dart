import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';

class CotisationForm extends StatefulWidget {
  final Map<String, dynamic>? cotisation;

  const CotisationForm({super.key, this.cotisation});

  @override
  State<CotisationForm> createState() => _CotisationFormState();
}

class _CotisationFormState extends State<CotisationForm> {
  final _formKey = GlobalKey<FormState>();
  final _titreController = TextEditingController();
  final _descriptionController = TextEditingController();

  int? _selectedMembre;
  int? _selectedModePaiement;
  DateTime? _dateDebut;
  DateTime? _dateFin;
  double? _montant;

  List<dynamic> _membres = [];
  List<dynamic> _modesPaiement = [];
  bool _isLoading = true;
  bool _isSubmitting = false;

  @override
  void initState() {
    super.initState();
    _loadData();
    if (widget.cotisation != null) {
      _populateFields();
    }
  }

  void _populateFields() {
    _titreController.text = widget.cotisation!['titre'] ?? '';
    _descriptionController.text = widget.cotisation!['description'] ?? '';
    _selectedMembre = widget.cotisation!['membre_id'];
    _selectedModePaiement = widget.cotisation!['mode_paiement_id'];
    _dateDebut = widget.cotisation!['date_debut'] != null
        ? DateTime.parse(widget.cotisation!['date_debut'])
        : null;
    _dateFin = widget.cotisation!['date_fin'] != null
        ? DateTime.parse(widget.cotisation!['date_fin'])
        : null;
    _montant = widget.cotisation!['montant']?.toDouble();
  }

  Future<void> _loadData() async {
    try {
      final [usersResponse, modesResponse] = await Future.wait([
        ApiService().get(ApiEndpoints.users),
        ApiService().get(ApiEndpoints.modesPaiement),
      ]);

      if (usersResponse.statusCode == 200) {
        final allUsers = jsonDecode(usersResponse.body);
        setState(() {
          _membres = allUsers
              .where(
                (u) => u['role'] == 'MEMBRE' || u['role'] == 'MEMBRE_AUTHORIZE',
              )
              .toList();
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

  Future<void> _selectDate(BuildContext context, bool isDebut) async {
    final picked = await showDatePicker(
      context: context,
      initialDate: isDebut
          ? (_dateDebut ?? DateTime.now())
          : (_dateFin ?? DateTime.now()),
      firstDate: DateTime(2020),
      lastDate: DateTime(2030),
    );

    if (picked != null) {
      setState(() {
        if (isDebut) {
          _dateDebut = picked;
        } else {
          _dateFin = picked;
        }
      });
    }
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isSubmitting = true);

    final body = {
      'membre': _selectedMembre,
      'mode_paiement': _selectedModePaiement,
      'titre': _titreController.text.trim(),
      'date_debut': _dateDebut?.toIso8601String(),
      'date_fin': _dateFin?.toIso8601String(),
      'montant': _montant,
    };

    try {
      final response = await ApiService().post(ApiEndpoints.cotisations, body);

      if (response.statusCode == 201) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Cotisation créée avec succès')),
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
          widget.cotisation == null
              ? 'Nouvelle cotisation'
              : 'Modifier cotisation',
        ),
        backgroundColor: Colors.orange.shade700,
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
                        labelText: 'Membre',
                        border: OutlineInputBorder(),
                      ),
                      value: _selectedMembre,
                      items: _membres
                          .map(
                            (m) => DropdownMenuItem<int>(
                              value: m['id'] as int,
                              child: Text(
                                '${m['prenom']} ${m['nom']} - ${m['telephone']}',
                              ),
                            ),
                          )
                          .toList(),
                      onChanged: (value) =>
                          setState(() => _selectedMembre = value),
                      validator: (value) =>
                          value == null ? 'Membre requis' : null,
                    ),
                    const SizedBox(height: 16),

                    TextFormField(
                      controller: _titreController,
                      decoration: const InputDecoration(
                        labelText: 'Titre de la cotisation',
                        border: OutlineInputBorder(),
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
                      ),
                      maxLines: 3,
                    ),
                    const SizedBox(height: 16),

                    DropdownButtonFormField<int>(
                      decoration: const InputDecoration(
                        labelText: 'Mode de paiement',
                        border: OutlineInputBorder(),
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

                    InkWell(
                      onTap: () => _selectDate(context, true),
                      child: InputDecorator(
                        decoration: const InputDecoration(
                          labelText: 'Date de début',
                          border: OutlineInputBorder(),
                        ),
                        child: Text(
                          _dateDebut != null
                              ? '${_dateDebut!.day}/${_dateDebut!.month}/${_dateDebut!.year}'
                              : 'Sélectionner une date',
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),

                    InkWell(
                      onTap: () => _selectDate(context, false),
                      child: InputDecorator(
                        decoration: const InputDecoration(
                          labelText: 'Date de fin',
                          border: OutlineInputBorder(),
                        ),
                        child: Text(
                          _dateFin != null
                              ? '${_dateFin!.day}/${_dateFin!.month}/${_dateFin!.year}'
                              : 'Sélectionner une date',
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),

                    TextFormField(
                      decoration: const InputDecoration(
                        labelText: 'Montant (FCFA)',
                        border: OutlineInputBorder(),
                        prefixText: 'FCFA ',
                      ),
                      keyboardType: TextInputType.number,
                      onChanged: (value) => _montant = double.tryParse(value),
                      validator: (value) =>
                          value == null || double.tryParse(value) == null
                          ? 'Montant valide requis'
                          : null,
                    ),
                    const SizedBox(height: 32),

                    ElevatedButton(
                      onPressed: _isSubmitting ? null : _submit,
                      style: ElevatedButton.styleFrom(
                        minimumSize: const Size(double.infinity, 50),
                        backgroundColor: Colors.orange.shade700,
                      ),
                      child: _isSubmitting
                          ? const CircularProgressIndicator()
                          : const Text(
                              'Créer la cotisation',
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
