import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';

class AbonnementForm extends StatefulWidget {
  final Map<String, dynamic>? abonnement;
  final bool isRenewal;

  const AbonnementForm({super.key, this.abonnement, this.isRenewal = false});

  @override
  State<AbonnementForm> createState() => _AbonnementFormState();
}

class _AbonnementFormState extends State<AbonnementForm> {
  final _formKey = GlobalKey<FormState>();
  int? _selectedMembre;
  int? _selectedModePaiement;
  int? _nombreMois;
  double? _prixAbonnement;

  List<dynamic> _membres = [];
  List<dynamic> _modesPaiement = [];
  bool _isLoading = true;
  bool _isSubmitting = false;

  @override
  void initState() {
    super.initState();
    _loadData();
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

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isSubmitting = true);

    final body = {
      'membre': _selectedMembre,
      'mode_paiement': _selectedModePaiement,
      'nombre_mois': _nombreMois,
      'prix_abonnement': _prixAbonnement,
    };

    String url;
    if (widget.isRenewal && widget.abonnement != null) {
      url = ApiEndpoints.renouvellement(widget.abonnement!['id']);
      body.addAll({
        'monthsToAdd': _nombreMois,
        'mode_paiement': _selectedModePaiement,
      });
    } else {
      url = ApiEndpoints.ajouterAbonnement;
    }

    try {
      final response = widget.isRenewal
          ? await ApiService().put(url, body)
          : await ApiService().post(url, body);

      if (response.statusCode == 201 || response.statusCode == 200) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text(
                widget.isRenewal ? 'Abonnement renouvelé' : 'Abonnement créé',
              ),
            ),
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
          widget.isRenewal ? 'Renouveler abonnement' : 'Nouvel abonnement',
        ),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Padding(
              padding: const EdgeInsets.all(16.0),
              child: Form(
                key: _formKey,
                child: Column(
                  children: [
                    if (!widget.isRenewal)
                      DropdownButtonFormField<int>(
                        decoration: const InputDecoration(
                          labelText: 'Membre',
                          border: OutlineInputBorder(),
                        ),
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
                    DropdownButtonFormField<int>(
                      decoration: const InputDecoration(
                        labelText: 'Mode de paiement',
                        border: OutlineInputBorder(),
                      ),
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
                        labelText: 'Nombre de mois',
                        border: OutlineInputBorder(),
                      ),
                      keyboardType: TextInputType.number,
                      onChanged: (value) => _nombreMois = int.tryParse(value),
                      validator: (value) =>
                          value == null || int.tryParse(value) == null
                          ? 'Nombre de mois valide requis'
                          : null,
                    ),
                    const SizedBox(height: 16),
                    TextFormField(
                      decoration: const InputDecoration(
                        labelText: 'Prix abonnement (FCFA)',
                        border: OutlineInputBorder(),
                      ),
                      keyboardType: TextInputType.number,
                      onChanged: (value) =>
                          _prixAbonnement = double.tryParse(value),
                      validator: (value) =>
                          value == null || double.tryParse(value) == null
                          ? 'Prix valide requis'
                          : null,
                    ),
                    const SizedBox(height: 32),
                    ElevatedButton(
                      onPressed: _isSubmitting ? null : _submit,
                      style: ElevatedButton.styleFrom(
                        minimumSize: const Size(double.infinity, 50),
                      ),
                      child: _isSubmitting
                          ? const CircularProgressIndicator()
                          : Text(widget.isRenewal ? 'Renouveler' : 'Créer'),
                    ),
                  ],
                ),
              ),
            ),
    );
  }
}
