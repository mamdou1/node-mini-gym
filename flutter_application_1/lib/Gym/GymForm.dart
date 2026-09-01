import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';

class GymForm extends StatefulWidget {
  final Map<String, dynamic>? gym;

  const GymForm({super.key, this.gym});

  @override
  State<GymForm> createState() => _GymFormState();
}

class _GymFormState extends State<GymForm> {
  final _formKey = GlobalKey<FormState>();
  final _nomController = TextEditingController();
  final _adresseController = TextEditingController();
  final _telephoneController = TextEditingController();
  bool _isSubmitting = false;

  @override
  void initState() {
    super.initState();
    if (widget.gym != null) {
      _nomController.text = widget.gym!['nom'] ?? '';
      _adresseController.text = widget.gym!['adresse'] ?? '';
      _telephoneController.text = widget.gym!['telephone'] ?? '';
    }
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isSubmitting = true);

    final body = {
      'nom': _nomController.text.trim(),
      'adresse': _adresseController.text.trim(),
      'telephone': _telephoneController.text.trim(),
    };

    try {
      late http.Response response;

      if (widget.gym != null) {
        response = await ApiService().put(
          '${ApiEndpoints.gyms}/${widget.gym!['id']}',
          body,
        );
      } else {
        response = await ApiService().post(ApiEndpoints.gyms, body);
      }

      if (response.statusCode == 201 || response.statusCode == 200) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text(
                widget.gym != null ? 'Salle modifiée' : 'Salle créée',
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
        title: Text(widget.gym == null ? 'Nouvelle salle' : 'Modifier salle'),
        backgroundColor: Colors.purple.shade700,
        foregroundColor: Colors.white,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: Column(
            children: [
              TextFormField(
                controller: _nomController,
                decoration: const InputDecoration(
                  labelText: 'Nom de la salle',
                  border: OutlineInputBorder(),
                  prefixIcon: Icon(Icons.fitness_center),
                ),
                validator: (value) =>
                    value == null || value.isEmpty ? 'Nom requis' : null,
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _adresseController,
                decoration: const InputDecoration(
                  labelText: 'Adresse',
                  border: OutlineInputBorder(),
                  prefixIcon: Icon(Icons.location_on),
                ),
                maxLines: 2,
                validator: (value) =>
                    value == null || value.isEmpty ? 'Adresse requise' : null,
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _telephoneController,
                decoration: const InputDecoration(
                  labelText: 'Téléphone',
                  border: OutlineInputBorder(),
                  prefixIcon: Icon(Icons.phone),
                ),
                keyboardType: TextInputType.phone,
                validator: (value) =>
                    value == null || value.isEmpty ? 'Téléphone requis' : null,
              ),
              const SizedBox(height: 32),
              ElevatedButton(
                onPressed: _isSubmitting ? null : _submit,
                style: ElevatedButton.styleFrom(
                  minimumSize: const Size(double.infinity, 50),
                  backgroundColor: Colors.purple.shade700,
                ),
                child: _isSubmitting
                    ? const CircularProgressIndicator()
                    : Text(
                        widget.gym == null
                            ? 'Créer la salle'
                            : 'Modifier la salle',
                      ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
