import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'package:image_picker/image_picker.dart';
import 'dart:io';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';

class UserForm extends StatefulWidget {
  final Map<String, dynamic>? user;
  final bool isSelfProfile;

  const UserForm({super.key, this.user, this.isSelfProfile = false});

  @override
  State<UserForm> createState() => _UserFormState();
}

class _UserFormState extends State<UserForm> {
  final _formKey = GlobalKey<FormState>();
  final _nomController = TextEditingController();
  final _prenomController = TextEditingController();
  final _emailController = TextEditingController();
  final _telephoneController = TextEditingController();
  final _adresseController = TextEditingController();
  final _pseudonymeController = TextEditingController();
  final _descriptionController = TextEditingController();

  String? _selectedRole = 'MEMBRE';
  String? _selectedGenre;
  int? _selectedModePaiement;
  double _fraisInscription = 0;
  File? _photoProfil;

  List<dynamic> _modesPaiement = [];
  List<int> _selectedGyms = [];
  List<dynamic> _gyms = [];
  bool _isLoading = true;
  bool _isSubmitting = false;

  final List<String> _roles = ['ADMIN', 'MEMBRE', 'MEMBRE_AUTHORIZE', 'COACH'];
  final List<String> _genres = ['HOMME', 'FEMME'];

  @override
  void initState() {
    super.initState();
    _loadData();
    if (widget.user != null) {
      _populateFields();
    }
  }

  void _populateFields() {
    _nomController.text = widget.user!['nom'] ?? '';
    _prenomController.text = widget.user!['prenom'] ?? '';
    _emailController.text = widget.user!['email'] ?? '';
    _telephoneController.text = widget.user!['telephone'] ?? '';
    _adresseController.text = widget.user!['adresse'] ?? '';
    _pseudonymeController.text = widget.user!['username'] ?? '';
    _descriptionController.text = widget.user!['description'] ?? '';
    _selectedRole = widget.user!['role'] ?? 'MEMBRE';
    _selectedGenre = widget.user!['genre'];
    _selectedModePaiement = widget.user!['mode_paiement_id'];
    _fraisInscription = widget.user!['frais_inscription']?.toDouble() ?? 0;
    _selectedGyms = (widget.user!['gyms'] as List? ?? [])
        .map<int>((gym) => gym['id'] as int)
        .toList();
  }

  Future<void> _loadData() async {
    try {
      final [modesResponse, gymsResponse] = await Future.wait([
        ApiService().get(ApiEndpoints.modesPaiement),
        ApiService().get(ApiEndpoints.gyms),
      ]);

      if (modesResponse.statusCode == 200) {
        final modesData = jsonDecode(modesResponse.body);
        setState(() {
          _modesPaiement = modesData['modes'] ?? [];
        });
      }

      if (gymsResponse.statusCode == 200) {
        setState(() {
          _gyms = jsonDecode(gymsResponse.body);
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

  Future<void> _pickImage() async {
    final picker = ImagePicker();
    final result = await picker.pickImage(source: ImageSource.gallery);

    if (result != null) {
      setState(() {
        _photoProfil = File(result.path);
      });
    }
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isSubmitting = true);

    try {
      final isEditing = widget.user != null;
      final endpoint = !isEditing
          ? ApiEndpoints.users
          : widget.isSelfProfile
          ? ApiEndpoints.updateOwnProfile(widget.user!['id'] as int)
          : ApiEndpoints.updateUserByAdmin(widget.user!['id'] as int);
      final request = http.MultipartRequest(
        isEditing ? 'PUT' : 'POST',
        Uri.parse(endpoint),
      );

      final token = ApiService().accessToken;
      request.headers['Authorization'] = 'Bearer $token';

      request.fields['nom'] = _nomController.text.trim();
      request.fields['prenom'] = _prenomController.text.trim();
      request.fields['email'] = _emailController.text.trim();
      request.fields['telephone'] = _telephoneController.text.trim();
      request.fields['adresse'] = _adresseController.text.trim();
      request.fields['username'] = _pseudonymeController.text.trim();
      if (!widget.isSelfProfile) request.fields['role'] = _selectedRole!;
      if (_selectedGenre != null) request.fields['genre'] = _selectedGenre!;
      if (_selectedRole == 'MEMBRE' && _selectedModePaiement != null) {
        request.fields['mode_paiement'] = _selectedModePaiement.toString();
      }
      if (_selectedRole == 'MEMBRE') {
        request.fields['description'] = _descriptionController.text.trim();
        request.fields['frais_inscription'] = _fraisInscription.toString();
      }
      if (!widget.isSelfProfile && _selectedGyms.isNotEmpty) {
        request.fields['gyms'] = jsonEncode(_selectedGyms);
      }

      if (_photoProfil != null) {
        request.files.add(
          await http.MultipartFile.fromPath('photoProfil', _photoProfil!.path),
        );
      }

      final response = await request.send();
      final responseBody = await response.stream.bytesToString();
      if (!mounted) return;

      if (response.statusCode == 200) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text(
                isEditing
                    ? 'Profil modifié avec succès'
                    : 'Utilisateur créé avec succès',
              ),
            ),
          );
          Navigator.pop(context, true);
        }
      } else {
        final error = jsonDecode(responseBody);
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text(error['message'] ?? 'Erreur')));
      }
    } catch (e) {
      if (!mounted) return;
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
          widget.user == null ? 'Nouvel utilisateur' : 'Modifier utilisateur',
        ),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Form(
                key: _formKey,
                child: Column(
                  children: [
                    GestureDetector(
                      onTap: _pickImage,
                      child: CircleAvatar(
                        radius: 50,
                        backgroundColor: Colors.grey.shade200,
                        backgroundImage: _photoProfil != null
                            ? FileImage(_photoProfil!)
                            : null,
                        child: _photoProfil == null
                            ? const Icon(
                                Icons.camera_alt,
                                size: 40,
                                color: Colors.grey,
                              )
                            : null,
                      ),
                    ),
                    const SizedBox(height: 16),
                    _buildTextField(
                      _pseudonymeController,
                      'Pseudonyme',
                      Icons.badge_outlined,
                      validator: (value) {
                        if ((value == null || value.trim().isEmpty) &&
                            (_nomController.text.trim().isEmpty ||
                                _prenomController.text.trim().isEmpty)) {
                          return 'Renseignez un pseudonyme ou le nom et le prénom';
                        }
                        return null;
                      },
                    ),
                    _buildTextField(
                      _nomController,
                      'Nom',
                      Icons.person,
                      validator: (value) =>
                          _pseudonymeController.text.trim().isEmpty &&
                              (value == null || value.trim().isEmpty)
                          ? 'Nom requis sans pseudonyme'
                          : null,
                    ),
                    _buildTextField(
                      _prenomController,
                      'Prénom',
                      Icons.person_outline,
                      validator: (value) =>
                          _pseudonymeController.text.trim().isEmpty &&
                              (value == null || value.trim().isEmpty)
                          ? 'Prénom requis sans pseudonyme'
                          : null,
                    ),
                    _buildTextField(
                      _emailController,
                      'Email',
                      Icons.email,
                      keyboardType: TextInputType.emailAddress,
                      required: false,
                    ),
                    _buildTextField(
                      _telephoneController,
                      'Téléphone',
                      Icons.phone,
                      keyboardType: TextInputType.phone,
                    ),
                    _buildTextField(
                      _adresseController,
                      'Adresse',
                      Icons.location_on,
                      required: false,
                    ),

                    if (!widget.isSelfProfile)
                      DropdownButtonFormField<String>(
                        decoration: const InputDecoration(
                          labelText: 'Rôle',
                          border: OutlineInputBorder(),
                        ),
                        value: _selectedRole,
                        items: _roles
                            .map(
                              (role) => DropdownMenuItem(
                                value: role,
                                child: Text(_getRoleText(role)),
                              ),
                            )
                            .toList(),
                        onChanged: (value) => setState(() {
                          _selectedRole = value;
                          if (value != 'MEMBRE') {
                            _selectedModePaiement = null;
                            _descriptionController.clear();
                          }
                        }),
                        validator: (value) =>
                            value == null ? 'Rôle requis' : null,
                      ),
                    if (!widget.isSelfProfile) const SizedBox(height: 16),

                    DropdownButtonFormField<String>(
                      decoration: const InputDecoration(
                        labelText: 'Genre (optionnel)',
                        border: OutlineInputBorder(),
                      ),
                      value: _selectedGenre,
                      items: _genres
                          .map(
                            (genre) => DropdownMenuItem(
                              value: genre,
                              child: Text(genre == 'HOMME' ? 'Homme' : 'Femme'),
                            ),
                          )
                          .toList(),
                      onChanged: (value) =>
                          setState(() => _selectedGenre = value),
                    ),
                    const SizedBox(height: 16),

                    if (_selectedRole == 'MEMBRE') ...[
                      DropdownButtonFormField<int>(
                        decoration: const InputDecoration(
                          labelText: 'Mode de paiement *',
                          border: OutlineInputBorder(),
                        ),
                        value: _selectedModePaiement,
                        items: _modesPaiement
                            .map(
                              (mode) => DropdownMenuItem<int>(
                                value: mode['id'] as int,
                                child: Text(mode['nom']),
                              ),
                            )
                            .toList(),
                        onChanged: (value) =>
                            setState(() => _selectedModePaiement = value),
                        validator: (value) =>
                            value == null ? 'Mode de paiement requis' : null,
                      ),
                      const SizedBox(height: 16),
                      _buildTextField(
                        _descriptionController,
                        'Description',
                        Icons.description_outlined,
                      ),
                      TextFormField(
                        decoration: const InputDecoration(
                          labelText: 'Frais d\'inscription (FCFA)',
                          border: OutlineInputBorder(),
                        ),
                        keyboardType: TextInputType.number,
                        initialValue: _fraisInscription.toString(),
                        onChanged: (value) =>
                            _fraisInscription = double.tryParse(value) ?? 0,
                      ),
                      const SizedBox(height: 16),
                    ],

                    if (!widget.isSelfProfile)
                      DropdownButtonFormField<int>(
                        decoration: const InputDecoration(
                          labelText: 'Salle (optionnel)',
                          border: OutlineInputBorder(),
                        ),
                        value: _selectedGyms.isNotEmpty
                            ? _selectedGyms.first
                            : null,
                        items: _gyms
                            .map(
                              (gym) => DropdownMenuItem<int>(
                                value: gym['id'] as int,
                                child: Text(gym['nom']),
                              ),
                            )
                            .toList(),
                        onChanged: (value) => setState(
                          () => _selectedGyms = value != null ? [value] : [],
                        ),
                      ),
                    const SizedBox(height: 32),

                    ElevatedButton(
                      onPressed: _isSubmitting ? null : _submit,
                      style: ElevatedButton.styleFrom(
                        minimumSize: const Size(double.infinity, 50),
                      ),
                      child: _isSubmitting
                          ? const CircularProgressIndicator()
                          : Text(
                              widget.user == null
                                  ? 'Créer l\'utilisateur'
                                  : 'Enregistrer les modifications',
                              style: const TextStyle(fontSize: 16),
                            ),
                    ),
                  ],
                ),
              ),
            ),
    );
  }

  Widget _buildTextField(
    TextEditingController controller,
    String label,
    IconData icon, {
    TextInputType keyboardType = TextInputType.text,
    bool required = true,
    String? Function(String?)? validator,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: TextFormField(
        controller: controller,
        decoration: InputDecoration(
          labelText: label,
          prefixIcon: Icon(icon),
          border: const OutlineInputBorder(),
        ),
        keyboardType: keyboardType,
        validator:
            validator ??
            (value) => required && (value == null || value.trim().isEmpty)
                ? '$label requis'
                : null,
      ),
    );
  }

  String _getRoleText(String role) {
    switch (role) {
      case 'ADMIN':
        return 'Admin';
      case 'MEMBRE_AUTHORIZE':
        return 'Membre Authorisé';
      case 'COACH':
        return 'Coach';
      default:
        return 'Membre';
    }
  }
}
