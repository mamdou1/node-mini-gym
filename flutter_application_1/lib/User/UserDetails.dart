import 'package:flutter/material.dart';
import 'dart:convert';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';
import '../components/AppBottomNavigation.dart';
import '../components/GymHeaderActions.dart';
import '../components/GymMoreMenu.dart';
import '../components/GymNotificationBell.dart';
import 'UserForm.dart';

class UserDetails extends StatefulWidget {
  final int userId;

  const UserDetails({super.key, required this.userId});

  @override
  State<UserDetails> createState() => _UserDetailsState();
}

class _UserDetailsState extends State<UserDetails> {
  Map<String, dynamic>? _user;
  List<dynamic> _abonnements = [];
  List<dynamic> _cotisations = [];
  bool _isLoading = true;
  int _selectedTab = 0;
  Map<String, dynamic>? _currentUser;

  @override
  void initState() {
    super.initState();
    _fetchDetails();
  }

  Future<void> _fetchDetails() async {
    setState(() => _isLoading = true);

    try {
      final [
        userResponse,
        abonnementsResponse,
        cotisationsResponse,
        meResponse,
      ] = await Future.wait([
        ApiService().get('${ApiEndpoints.users}/${widget.userId}'),
        ApiService().get(ApiEndpoints.abonnements),
        ApiService().get(ApiEndpoints.userCotisations(widget.userId)),
        ApiService().get(ApiEndpoints.userMe),
      ]);

      if (meResponse.statusCode == 200) {
        _currentUser = jsonDecode(meResponse.body);
      }

      if (userResponse.statusCode == 200) {
        setState(() {
          _user = jsonDecode(userResponse.body);
        });
      }

      if (abonnementsResponse.statusCode == 200) {
        final allAbonnements = jsonDecode(abonnementsResponse.body);
        setState(() {
          _abonnements = allAbonnements
              .where((a) => a['membre_id'] == widget.userId)
              .toList();
        });
      }

      if (cotisationsResponse.statusCode == 200) {
        setState(() {
          _cotisations = jsonDecode(cotisationsResponse.body);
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

  Future<void> _deleteUser() async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Confirmation'),
        content: const Text('Voulez-vous vraiment supprimer cet utilisateur ?'),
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
      final response = await ApiService().delete(
        '${ApiEndpoints.users}/${widget.userId}',
      );
      if (!mounted) return;

      if (response.statusCode == 200) {
        if (mounted) {
          ScaffoldMessenger.of(
            context,
          ).showSnackBar(const SnackBar(content: Text('Utilisateur supprimé')));
          Navigator.pop(context, true);
        }
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Erreur lors de la suppression')),
        );
      }
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('Erreur: $e')));
    }
  }

  String _getRoleText(String role) {
    switch (role) {
      case 'ADMIN':
        return 'Administrateur';
      case 'MEMBRE_AUTHORIZE':
        return 'Membre Authorisé';
      case 'COACH':
        return 'Coach';
      default:
        return 'Membre';
    }
  }

  Color _getStatusColor(String status) {
    switch (status) {
      case 'EN_COURS':
        return Colors.green;
      case 'PAUSE':
        return Colors.orange;
      case 'RESILIE':
        return Colors.red;
      default:
        return Colors.grey;
    }
  }

  bool get _hasMembershipDetails => _user?['role'] == 'MEMBRE';
  bool get _canEdit =>
      _currentUser?['role'] == 'ADMIN' || _currentUser?['id'] == widget.userId;
  bool get _canDelete =>
      _currentUser?['role'] == 'ADMIN' && _currentUser?['id'] != widget.userId;

  Future<void> _editUser() async {
    if (_user == null || !_canEdit) return;
    final result = await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => UserForm(
          user: _user,
          isSelfProfile: _currentUser?['id'] == widget.userId,
        ),
      ),
    );
    if (result == true) await _fetchDetails();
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
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _user == null
          ? const Center(child: Text('Utilisateur non trouvé'))
          : DefaultTabController(
              length: _hasMembershipDetails ? 3 : 2,
              child: Column(
                children: [
                  _buildProfileHeader(),
                  TabBar(
                    tabs: [
                      const Tab(text: 'Info', icon: Icon(Icons.info)),
                      if (_hasMembershipDetails)
                        const Tab(
                          text: 'Abonnements',
                          icon: Icon(Icons.subscriptions),
                        ),
                      const Tab(text: 'Cotisations', icon: Icon(Icons.payment)),
                    ],
                    onTap: (index) => setState(() => _selectedTab = index),
                  ),
                  Expanded(
                    child: IndexedStack(
                      index: _selectedTab,
                      children: [
                        _buildInfoTab(),
                        if (_hasMembershipDetails) _buildAbonnementsTab(),
                        _buildCotisationsTab(),
                      ],
                    ),
                  ),
                ],
              ),
            ),
      bottomNavigationBar: const AppBottomNavigation(currentIndex: 1),
    );
  }

  Widget _buildProfileHeader() {
    return Container(
      padding: const EdgeInsets.all(24),
      color: Colors.blue.shade50,
      child: Column(
        children: [
          CircleAvatar(
            radius: 50,
            backgroundColor: Colors.blue.shade200,
            child: Text(
              _displayName().isEmpty
                  ? '?'
                  : _displayName().substring(0, 1).toUpperCase(),
              style: const TextStyle(fontSize: 40, fontWeight: FontWeight.bold),
            ),
          ),
          const SizedBox(height: 12),
          Text(
            _displayName(),
            style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
          ),
          Container(
            margin: const EdgeInsets.only(top: 8),
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
            decoration: BoxDecoration(
              color: Colors.blue.shade200,
              borderRadius: BorderRadius.circular(20),
            ),
            child: Text(
              _getRoleText(_user!['role']),
              style: const TextStyle(fontWeight: FontWeight.w500),
            ),
          ),
        ],
      ),
    );
  }

  String _displayName() {
    final pseudonyme = _user?['pseudonyme']?.toString().trim() ?? '';
    if (pseudonyme.isNotEmpty) return pseudonyme;
    final prenom = _user?['prenom']?.toString().trim() ?? '';
    final nom = _user?['nom']?.toString().trim() ?? '';
    return '$prenom $nom'.trim();
  }

  Widget _buildInfoTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _buildInfoRow('Email', _user!['email'] ?? 'N/A', Icons.email),
              _buildInfoRow(
                'Téléphone',
                _user!['telephone'] ?? 'N/A',
                Icons.phone,
              ),
              _buildInfoRow(
                'Adresse',
                _user!['adresse'] ?? 'N/A',
                Icons.location_on,
              ),
              _buildInfoRow(
                'Genre',
                _user!['genre'] == 'HOMME' ? 'Homme' : 'Femme',
                Icons.person,
              ),
              if (_hasMembershipDetails) ...[
                _buildInfoRow(
                  'Frais inscription',
                  '${_user!['frais_inscription'] ?? 0} FCFA',
                  Icons.money,
                ),
                _buildInfoRow(
                  'Frais payé',
                  _user!['frais_inscription_payer'] == true ? 'Oui' : 'Non',
                  Icons.check_circle,
                  color: _user!['frais_inscription_payer'] == true
                      ? Colors.green
                      : Colors.red,
                ),
              ],
              const Divider(height: 32),
              const Text(
                'Salles associées',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              ...(_user!['gyms'] as List? ?? []).map(
                (gym) => ListTile(
                  leading: const Icon(Icons.fitness_center),
                  title: Text(gym['nom']),
                  subtitle: Text(gym['adresse'] ?? ''),
                ),
              ),
              const SizedBox(height: 24),
              if (_canEdit)
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    onPressed: _editUser,
                    icon: const Icon(Icons.edit),
                    label: Text(
                      _currentUser?['id'] == widget.userId
                          ? 'Modifier mon profil'
                          : 'Modifier ce membre',
                    ),
                  ),
                ),
              if (_canDelete) ...[
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton.icon(
                    onPressed: _deleteUser,
                    icon: const Icon(Icons.delete),
                    label: const Text('Supprimer ce membre'),
                    style: OutlinedButton.styleFrom(
                      foregroundColor: Colors.red,
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildAbonnementsTab() {
    if (_abonnements.isEmpty) {
      return const Center(child: Text('Aucun abonnement'));
    }

    return ListView.builder(
      padding: const EdgeInsets.all(12),
      itemCount: _abonnements.length,
      itemBuilder: (context, index) {
        final abo = _abonnements[index];
        return Card(
          child: ListTile(
            title: Text('Abonnement #${abo['id']}'),
            subtitle: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Fin: ${_formatDate(abo['date_fin'])}'),
                Text(
                  '${abo['nombre_mois']} mois - ${abo['prix_abonnement']} FCFA',
                ),
              ],
            ),
            trailing: Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(
                color: _getStatusColor(abo['status_abonnement']),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                _getStatusText(abo['status_abonnement']),
                style: const TextStyle(color: Colors.white, fontSize: 12),
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildCotisationsTab() {
    if (_cotisations.isEmpty) {
      return const Center(child: Text('Aucune cotisation'));
    }

    return ListView.builder(
      padding: const EdgeInsets.all(12),
      itemCount: _cotisations.length,
      itemBuilder: (context, index) {
        final cot = _cotisations[index];
        return Card(
          child: ListTile(
            title: Text(cot['titre']),
            subtitle: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Du ${_formatDate(cot['date_debut'])} au ${_formatDate(cot['date_fin'])}',
                ),
                Text('Montant: ${cot['montant']} FCFA'),
              ],
            ),
            trailing: Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(
                color: cot['status'] == 'PAYER' ? Colors.green : Colors.red,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                cot['status'] == 'PAYER' ? 'Payé' : 'Non payé',
                style: const TextStyle(color: Colors.white, fontSize: 12),
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildInfoRow(
    String label,
    String value,
    IconData icon, {
    Color? color,
  }) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        children: [
          Icon(icon, size: 20, color: Colors.grey.shade600),
          const SizedBox(width: 12),
          SizedBox(
            width: 120,
            child: Text(label, style: const TextStyle(color: Colors.grey)),
          ),
          Expanded(
            child: Text(
              value,
              style: TextStyle(fontWeight: FontWeight.w500, color: color),
            ),
          ),
        ],
      ),
    );
  }

  String _formatDate(String? dateString) {
    if (dateString == null) return 'N/A';
    final date = DateTime.parse(dateString);
    return '${date.day}/${date.month}/${date.year}';
  }

  String _getStatusText(String status) {
    switch (status) {
      case 'EN_COURS':
        return 'En cours';
      case 'PAUSE':
        return 'Pause';
      case 'RESILIE':
        return 'Résilié';
      default:
        return status;
    }
  }
}
