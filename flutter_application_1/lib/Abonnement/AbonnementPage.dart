import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';
import 'AbonnementForm.dart';
import 'AbonnementDetails.dart';
import '../components/AppBottomNavigation.dart';
import '../components/GymHeaderActions.dart';
import '../components/GymMoreMenu.dart';
import '../components/GymNotificationBell.dart';

class AbonnementPage extends StatefulWidget {
  const AbonnementPage({super.key});

  @override
  State<AbonnementPage> createState() => _AbonnementPageState();
}

class _AbonnementPageState extends State<AbonnementPage> {
  List<dynamic> _abonnements = [];
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _fetchAbonnements();
  }

  Future<void> _fetchAbonnements() async {
    setState(() => _isLoading = true);

    try {
      final response = await ApiService().get(ApiEndpoints.abonnements);

      if (response.statusCode == 200) {
        setState(() {
          _abonnements = jsonDecode(response.body);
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

  Future<void> _pauseAbonnement(int id) async {
    final response = await ApiService().patch(ApiEndpoints.pause(id), {});

    if (response.statusCode == 200) {
      _fetchAbonnements();
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(const SnackBar(content: Text('Abonnement mis en pause')));
    } else {
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(const SnackBar(content: Text('Erreur lors de la pause')));
    }
  }

  Future<void> _reprendreAbonnement(int id) async {
    final response = await ApiService().patch(ApiEndpoints.reprendre(id), {});

    if (response.statusCode == 200) {
      _fetchAbonnements();
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(const SnackBar(content: Text('Abonnement repris')));
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Erreur lors de la reprise')),
      );
    }
  }

  Future<void> _resilierAbonnement(int id) async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Confirmation'),
        content: const Text('Voulez-vous vraiment résilier cet abonnement ?'),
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

    final response = await ApiService().patch(ApiEndpoints.resilier(id), {});

    if (response.statusCode == 200) {
      _fetchAbonnements();
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(const SnackBar(content: Text('Abonnement résilié')));
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Erreur lors de la résiliation')),
      );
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
      case 'EXPIRE':
        return Colors.grey;
      default:
        return Colors.blue;
    }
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

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const GymHeaderActions(),
        backgroundColor: const Color(0xFF9C27B0),
        foregroundColor: Colors.white,
        actions: const [
          GymNotificationBell(),
          SizedBox(width: 8),
          GymMoreMenu(),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () async {
          final result = await Navigator.push(
            context,
            MaterialPageRoute(builder: (context) => const AbonnementForm()),
          );
          if (result == true) _fetchAbonnements();
        },
        child: const Icon(Icons.add),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? Center(child: Text(_error!))
          : _abonnements.isEmpty
          ? const Center(child: Text('Aucun abonnement'))
          : ListView.builder(
              padding: const EdgeInsets.all(12),
              itemCount: _abonnements.length,
              itemBuilder: (context, index) {
                final abo = _abonnements[index];
                return Card(
                  margin: const EdgeInsets.only(bottom: 12),
                  child: ListTile(
                    onTap: () async {
                      final result = await Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (context) =>
                              AbonnementDetails(abonnementId: abo['id']),
                        ),
                      );
                      if (result == true) _fetchAbonnements();
                    },
                    leading: CircleAvatar(
                      backgroundColor: _getStatusColor(
                        abo['status_abonnement'],
                      ),
                      child: Text(
                        abo['nombre_mois'].toString(),
                        style: const TextStyle(color: Colors.white),
                      ),
                    ),
                    title: Text(
                      '${abo['membre']?['prenom'] ?? ''} ${abo['membre']?['nom'] ?? ''}',
                      style: const TextStyle(fontWeight: FontWeight.bold),
                    ),
                    subtitle: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Fin: ${_formatDate(abo['date_fin'])}'),
                        Text('Prix: ${abo['prix_abonnement']} FCFA'),
                      ],
                    ),
                    trailing: PopupMenuButton<String>(
                      onSelected: (value) {
                        switch (value) {
                          case 'pause':
                            _pauseAbonnement(abo['id']);
                            break;
                          case 'reprendre':
                            _reprendreAbonnement(abo['id']);
                            break;
                          case 'resilier':
                            _resilierAbonnement(abo['id']);
                            break;
                        }
                      },
                      itemBuilder: (context) => [
                        if (abo['status_abonnement'] == 'EN_COURS')
                          const PopupMenuItem(
                            value: 'pause',
                            child: Text('Mettre en pause'),
                          ),
                        if (abo['status_abonnement'] == 'PAUSE')
                          const PopupMenuItem(
                            value: 'reprendre',
                            child: Text('Reprendre'),
                          ),
                        if (abo['status_abonnement'] != 'RESILIE')
                          const PopupMenuItem(
                            value: 'resilier',
                            child: Text('Résilier'),
                          ),
                      ],
                    ),
                  ),
                );
              },
            ),
      bottomNavigationBar: const AppBottomNavigation(currentIndex: 2),
    );
  }

  String _formatDate(String? dateString) {
    if (dateString == null) return 'N/A';
    final date = DateTime.parse(dateString);
    return '${date.day}/${date.month}/${date.year}';
  }
}
