import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';
import 'CotisationForm.dart';
import 'CotisationDetails.dart';
import '../components/AppBottomNavigation.dart';
import '../components/GymHeaderActions.dart';
import '../components/GymMoreMenu.dart';
import '../components/GymNotificationBell.dart';

class CotisationPage extends StatefulWidget {
  const CotisationPage({super.key});

  @override
  State<CotisationPage> createState() => _CotisationPageState();
}

class _CotisationPageState extends State<CotisationPage> {
  List<dynamic> _cotisations = [];
  bool _isLoading = true;
  String? _error;
  String _searchQuery = '';
  String _filterStatus = 'TOUS';

  @override
  void initState() {
    super.initState();
    _fetchCotisations();
  }

  Future<void> _fetchCotisations() async {
    setState(() => _isLoading = true);

    try {
      final response = await ApiService().get(ApiEndpoints.cotisations);

      if (response.statusCode == 200) {
        setState(() {
          _cotisations = jsonDecode(response.body);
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

  Future<void> _payerCotisation(int id, double montantRestant) async {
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

    try {
      final response = await ApiService().patch(
        ApiEndpoints.payerCotisation(id),
        {'montant': result},
      );

      if (response.statusCode == 200) {
        _fetchCotisations();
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
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('Erreur: $e')));
    }
  }

  List<dynamic> get _filteredCotisations {
    var filtered = _cotisations;

    if (_searchQuery.isNotEmpty) {
      filtered = filtered.where((c) {
        final titre = c['titre']?.toLowerCase() ?? '';
        final membre =
            '${c['membre']?['prenom'] ?? ''} ${c['membre']?['nom'] ?? ''}'
                .toLowerCase();
        final query = _searchQuery.toLowerCase();
        return titre.contains(query) || membre.contains(query);
      }).toList();
    }

    if (_filterStatus != 'TOUS') {
      filtered = filtered.where((c) => c['status'] == _filterStatus).toList();
    }

    return filtered;
  }

  double _getMontantRestant(Map<String, dynamic> cotisation) {
    final montant = (cotisation['montant'] ?? 0).toDouble();
    final montantTotal = (cotisation['montant_total'] ?? 0).toDouble();
    return montant - montantTotal;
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
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(110),
          child: Padding(
            padding: const EdgeInsets.all(8.0),
            child: Column(
              children: [
                TextField(
                  decoration: const InputDecoration(
                    hintText: 'Rechercher...',
                    prefixIcon: Icon(Icons.search),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.all(Radius.circular(10)),
                    ),
                    filled: true,
                    fillColor: Colors.white,
                  ),
                  onChanged: (value) => setState(() => _searchQuery = value),
                ),
                const SizedBox(height: 8),
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: [
                      _buildFilterChip('TOUS', 'Tous'),
                      _buildFilterChip(
                        'NON_PAYER',
                        'Non payé',
                        color: Colors.red,
                      ),
                      _buildFilterChip('PAYER', 'Payé', color: Colors.green),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () async {
          final result = await Navigator.push(
            context,
            MaterialPageRoute(builder: (context) => const CotisationForm()),
          );
          if (result == true) _fetchCotisations();
        },
        child: const Icon(Icons.add),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? Center(child: Text(_error!))
          : _filteredCotisations.isEmpty
          ? const Center(child: Text('Aucune cotisation'))
          : ListView.builder(
              padding: const EdgeInsets.all(12),
              itemCount: _filteredCotisations.length,
              itemBuilder: (context, index) {
                final cot = _filteredCotisations[index];
                final montantRestant = _getMontantRestant(cot);
                final estPaye = cot['status'] == 'PAYER';

                return Card(
                  margin: const EdgeInsets.only(bottom: 12),
                  child: InkWell(
                    onTap: () async {
                      final result = await Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (context) =>
                              CotisationDetails(cotisationId: cot['id']),
                        ),
                      );
                      if (result == true) _fetchCotisations();
                    },
                    borderRadius: BorderRadius.circular(12),
                    child: Padding(
                      padding: const EdgeInsets.all(12),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Expanded(
                                child: Text(
                                  cot['titre'] ?? 'Sans titre',
                                  style: const TextStyle(
                                    fontSize: 16,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ),
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 8,
                                  vertical: 4,
                                ),
                                decoration: BoxDecoration(
                                  color: estPaye ? Colors.green : Colors.red,
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Text(
                                  estPaye ? 'Payé' : 'Non payé',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 12,
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 8),
                          Text(
                            'Membre: ${cot['membre']?['prenom'] ?? ''} ${cot['membre']?['nom'] ?? ''}',
                            style: const TextStyle(fontSize: 14),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'Période: ${_formatDate(cot['date_debut'])} - ${_formatDate(cot['date_fin'])}',
                            style: const TextStyle(
                              fontSize: 12,
                              color: Colors.grey,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                'Montant: ${cot['montant']} FCFA',
                                style: const TextStyle(
                                  fontWeight: FontWeight.w500,
                                ),
                              ),
                              if (!estPaye && montantRestant > 0)
                                Text(
                                  'Reste: ${montantRestant.toStringAsFixed(0)} FCFA',
                                  style: const TextStyle(color: Colors.orange),
                                ),
                            ],
                          ),
                          if (!estPaye && montantRestant > 0)
                            Padding(
                              padding: const EdgeInsets.only(top: 8),
                              child: ElevatedButton.icon(
                                onPressed: () =>
                                    _payerCotisation(cot['id'], montantRestant),
                                icon: const Icon(Icons.payment, size: 18),
                                label: const Text('Effectuer paiement'),
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: Colors.green,
                                  foregroundColor: Colors.white,
                                  minimumSize: const Size(double.infinity, 36),
                                ),
                              ),
                            ),
                        ],
                      ),
                    ),
                  ),
                );
              },
            ),
      bottomNavigationBar: const AppBottomNavigation(currentIndex: 3),
    );
  }

  Widget _buildFilterChip(
    String value,
    String label, {
    Color color = Colors.grey,
  }) {
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: FilterChip(
        label: Text(label),
        selected: _filterStatus == value,
        onSelected: (selected) {
          setState(() {
            _filterStatus = selected ? value : 'TOUS';
          });
        },
        backgroundColor: Colors.grey.shade200,
        selectedColor: color.withOpacity(0.2),
        checkmarkColor: color,
      ),
    );
  }

  String _formatDate(String? dateString) {
    if (dateString == null) return 'N/A';
    final date = DateTime.parse(dateString);
    return '${date.day}/${date.month}/${date.year}';
  }
}
