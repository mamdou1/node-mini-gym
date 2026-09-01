import 'package:flutter/material.dart';
import 'dart:convert';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';
import '../components/AppBottomNavigation.dart';
import '../components/GymHeaderActions.dart';
import '../components/GymMoreMenu.dart';
import '../components/GymNotificationBell.dart';
import 'AbonnementForm.dart';

class AbonnementDetails extends StatefulWidget {
  final int abonnementId;

  const AbonnementDetails({super.key, required this.abonnementId});

  @override
  State<AbonnementDetails> createState() => _AbonnementDetailsState();
}

class _AbonnementDetailsState extends State<AbonnementDetails> {
  Map<String, dynamic>? _abonnement;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _fetchDetails();
  }

  Future<void> _fetchDetails() async {
    setState(() => _isLoading = true);

    try {
      final response = await ApiService().get(
        '${ApiEndpoints.abonnements}/${widget.abonnementId}',
      );

      if (response.statusCode == 200) {
        setState(() {
          _abonnement = jsonDecode(response.body);
          _isLoading = false;
        });
      } else {
        setState(() => _isLoading = false);
      }
    } catch (e) {
      setState(() => _isLoading = false);
    }
  }

  Future<void> _renew() async {
    final result = await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) =>
            AbonnementForm(abonnement: _abonnement, isRenewal: true),
      ),
    );
    if (result == true) _fetchDetails();
  }

  String _formatDate(String? dateString) {
    if (dateString == null) return 'N/A';
    final date = DateTime.parse(dateString);
    return '${date.day}/${date.month}/${date.year} à ${date.hour}:${date.minute}';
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
          : _abonnement == null
          ? const Center(child: Text('Abonnement non trouvé'))
          : SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildInfoCard(),
                  const SizedBox(height: 16),
                  _buildMemberCard(),
                  const SizedBox(height: 16),
                  _buildGymCard(),
                  const SizedBox(height: 16),
                  _buildPaymentCard(),
                  const SizedBox(height: 24),
                  ElevatedButton.icon(
                    onPressed: _renew,
                    icon: const Icon(Icons.refresh),
                    label: const Text('Renouveler'),
                    style: ElevatedButton.styleFrom(
                      minimumSize: const Size(double.infinity, 50),
                    ),
                  ),
                ],
              ),
            ),
      bottomNavigationBar: const AppBottomNavigation(currentIndex: 2),
    );
  }

  Widget _buildInfoCard() {
    final status = _abonnement!['status_abonnement'];
    Color statusColor;
    switch (status) {
      case 'EN_COURS':
        statusColor = Colors.green;
        break;
      case 'PAUSE':
        statusColor = Colors.orange;
        break;
      case 'RESILIE':
        statusColor = Colors.red;
        break;
      default:
        statusColor = Colors.grey;
    }

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Informations',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const Divider(),
            _buildInfoRow('Début', _formatDate(_abonnement!['date_debut'])),
            _buildInfoRow('Fin', _formatDate(_abonnement!['date_fin'])),
            _buildInfoRow(
              'Nombre de mois',
              _abonnement!['nombre_mois'].toString(),
            ),
            _buildInfoRow('Prix', '${_abonnement!['prix_abonnement']} FCFA'),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Statut'),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 4,
                  ),
                  decoration: BoxDecoration(
                    color: statusColor,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    _getStatusText(status),
                    style: const TextStyle(color: Colors.white),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMemberCard() {
    final membre = _abonnement!['membre'] ?? {};
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Membre',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const Divider(),
            _buildInfoRow(
              'Nom',
              '${membre['prenom'] ?? ''} ${membre['nom'] ?? ''}',
            ),
            _buildInfoRow('Email', membre['email'] ?? 'N/A'),
            _buildInfoRow('Téléphone', membre['telephone'] ?? 'N/A'),
            _buildInfoRow('Adresse', membre['adresse'] ?? 'N/A'),
          ],
        ),
      ),
    );
  }

  Widget _buildGymCard() {
    final gym = _abonnement!['gym'] ?? {};
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Salle',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const Divider(),
            _buildInfoRow('Nom', gym['nom'] ?? 'N/A'),
            _buildInfoRow('Adresse', gym['adresse'] ?? 'N/A'),
          ],
        ),
      ),
    );
  }

  Widget _buildPaymentCard() {
    final mode = _abonnement!['mode_paiement'] ?? {};
    final admin = _abonnement!['admin'] ?? {};
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Paiement',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const Divider(),
            _buildInfoRow('Mode', mode['nom'] ?? 'N/A'),
            _buildInfoRow(
              'Enregistré par',
              '${admin['prenom'] ?? ''} ${admin['nom'] ?? ''}',
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(color: Colors.grey)),
          Expanded(
            child: Text(
              value,
              textAlign: TextAlign.right,
              style: const TextStyle(fontWeight: FontWeight.w500),
            ),
          ),
        ],
      ),
    );
  }

  String _getStatusText(String status) {
    switch (status) {
      case 'EN_COURS':
        return 'En cours';
      case 'PAUSE':
        return 'En pause';
      case 'RESILIE':
        return 'Résilié';
      case 'EXPIRE':
        return 'Expiré';
      default:
        return status;
    }
  }
}
