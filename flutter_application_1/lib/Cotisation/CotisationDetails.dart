import 'package:flutter/material.dart';
import 'dart:convert';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';
import '../components/AppBottomNavigation.dart';
import '../components/GymHeaderActions.dart';
import '../components/GymMoreMenu.dart';
import '../components/GymNotificationBell.dart';

class CotisationDetails extends StatefulWidget {
  final int cotisationId;

  const CotisationDetails({super.key, required this.cotisationId});

  @override
  State<CotisationDetails> createState() => _CotisationDetailsState();
}

class _CotisationDetailsState extends State<CotisationDetails> {
  Map<String, dynamic>? _cotisation;
  bool _isLoading = true;
  bool _isPaying = false;

  @override
  void initState() {
    super.initState();
    _fetchDetails();
  }

  Future<void> _fetchDetails() async {
    setState(() => _isLoading = true);

    try {
      final response = await ApiService().get(
        '${ApiEndpoints.cotisations}/${widget.cotisationId}',
      );

      if (response.statusCode == 200) {
        setState(() {
          _cotisation = jsonDecode(response.body);
          _isLoading = false;
        });
      } else {
        setState(() => _isLoading = false);
      }
    } catch (e) {
      setState(() => _isLoading = false);
    }
  }

  Future<void> _payerCotisation() async {
    final montantRestant = _getMontantRestant();
    final montantController = TextEditingController(
      text: montantRestant.toString(),
    );

    final result = await showDialog<double>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Paiement cotisation'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('Cotisation: ${_cotisation?['titre']}'),
            const SizedBox(height: 8),
            Text('Montant total: ${_cotisation?['montant']} FCFA'),
            Text('Déjà payé: ${_cotisation?['montant_total'] ?? 0} FCFA'),
            const Divider(),
            const Text('Montant à payer:'),
            TextField(
              controller: montantController,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(
                border: OutlineInputBorder(),
                suffixText: 'FCFA',
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Annuler'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(
              context,
              double.tryParse(montantController.text) ?? 0,
            ),
            child: const Text('Payer'),
          ),
        ],
      ),
    );

    if (result == null || result <= 0) return;

    setState(() => _isPaying = true);

    try {
      final response = await ApiService().patch(
        ApiEndpoints.payerCotisation(widget.cotisationId),
        {'montant': result},
      );
      if (!mounted) return;

      if (response.statusCode == 200) {
        _fetchDetails();
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Paiement effectué avec succès')),
        );
      } else {
        final error = jsonDecode(response.body);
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
      if (mounted) setState(() => _isPaying = false);
    }
  }

  double _getMontantRestant() {
    final montant = (_cotisation?['montant'] ?? 0).toDouble();
    final montantTotal = (_cotisation?['montant_total'] ?? 0).toDouble();
    return montant - montantTotal;
  }

  String _formatDate(String? dateString) {
    if (dateString == null) return 'N/A';
    final date = DateTime.parse(dateString);
    return '${date.day}/${date.month}/${date.year}';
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
          : _cotisation == null
          ? const Center(child: Text('Cotisation non trouvée'))
          : SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Column(
                children: [
                  _buildInfoCard(),
                  const SizedBox(height: 16),
                  _buildMemberCard(),
                  const SizedBox(height: 16),
                  _buildPaymentCard(),
                  if (_cotisation!['status'] != 'PAYER' &&
                      _getMontantRestant() > 0)
                    Padding(
                      padding: const EdgeInsets.only(top: 24),
                      child: ElevatedButton.icon(
                        onPressed: _isPaying ? null : _payerCotisation,
                        icon: _isPaying
                            ? const SizedBox(
                                width: 20,
                                height: 20,
                                child: CircularProgressIndicator(
                                  strokeWidth: 2,
                                ),
                              )
                            : const Icon(Icons.payment),
                        label: Text(
                          _isPaying
                              ? 'Traitement...'
                              : 'Payer ${_getMontantRestant().toStringAsFixed(0)} FCFA',
                        ),
                        style: ElevatedButton.styleFrom(
                          minimumSize: const Size(double.infinity, 50),
                          backgroundColor: Colors.green,
                        ),
                      ),
                    ),
                ],
              ),
            ),
      bottomNavigationBar: const AppBottomNavigation(currentIndex: 3),
    );
  }

  Widget _buildInfoCard() {
    final estPaye = _cotisation!['status'] == 'PAYER';
    final montantRestant = _getMontantRestant();

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Informations',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 4,
                  ),
                  decoration: BoxDecoration(
                    color: estPaye ? Colors.green : Colors.red,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    estPaye ? 'Payé' : 'Non payé',
                    style: const TextStyle(color: Colors.white),
                  ),
                ),
              ],
            ),
            const Divider(),
            _buildInfoRow('Titre', _cotisation!['titre'] ?? 'N/A'),
            _buildInfoRow(
              'Description',
              _cotisation!['description'] ?? 'Aucune',
            ),
            _buildInfoRow(
              'Date début',
              _formatDate(_cotisation!['date_debut']),
            ),
            _buildInfoRow('Date fin', _formatDate(_cotisation!['date_fin'])),
            const SizedBox(height: 8),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.grey.shade100,
                borderRadius: BorderRadius.circular(8),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Montant total',
                    style: TextStyle(fontWeight: FontWeight.bold),
                  ),
                  Text(
                    '${_cotisation!['montant']} FCFA',
                    style: const TextStyle(fontWeight: FontWeight.bold),
                  ),
                ],
              ),
            ),
            if (!estPaye)
              Container(
                margin: const EdgeInsets.only(top: 8),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.orange.shade50,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: Colors.orange.shade200),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'Reste à payer',
                      style: TextStyle(fontWeight: FontWeight.bold),
                    ),
                    Text(
                      '${montantRestant.toStringAsFixed(0)} FCFA',
                      style: const TextStyle(
                        fontWeight: FontWeight.bold,
                        color: Colors.orange,
                      ),
                    ),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildMemberCard() {
    final membre = _cotisation!['membre'] ?? {};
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
          ],
        ),
      ),
    );
  }

  Widget _buildPaymentCard() {
    final mode = _cotisation!['mode_paiement'] ?? {};
    final admin = _cotisation!['admin'] ?? {};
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
            _buildInfoRow('Mode de paiement', mode['nom'] ?? 'N/A'),
            _buildInfoRow(
              'Enregistré par',
              '${admin['prenom'] ?? ''} ${admin['nom'] ?? ''}',
            ),
            if (_cotisation!['date_payer'] != null)
              _buildInfoRow(
                'Date de paiement',
                _formatDate(_cotisation!['date_payer']),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 120,
            child: Text(label, style: const TextStyle(color: Colors.grey)),
          ),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(fontWeight: FontWeight.w500),
            ),
          ),
        ],
      ),
    );
  }
}
