import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';
import '../components/AppBottomNavigation.dart';
import '../components/GymHeaderActions.dart';
import '../components/GymMoreMenu.dart';
import '../components/GymNotificationBell.dart';
import 'DepenseForm.dart';
import 'DepenseDetails.dart';

class DepensePage extends StatefulWidget {
  const DepensePage({super.key});

  @override
  State<DepensePage> createState() => _DepensePageState();
}

class _DepensePageState extends State<DepensePage> {
  List<dynamic> _depenses = [];
  bool _isLoading = true;
  String? _error;
  String _searchQuery = '';
  double _totalDepense = 0;

  @override
  void initState() {
    super.initState();
    _fetchDepenses();
  }

  Future<void> _fetchDepenses() async {
    setState(() => _isLoading = true);

    try {
      final [depensesResponse, totalResponse] = await Future.wait([
        ApiService().get(ApiEndpoints.depenses),
        ApiService().get(ApiEndpoints.depenseTotal),
      ]);

      if (depensesResponse.statusCode == 200) {
        setState(() {
          _depenses = jsonDecode(depensesResponse.body);
        });
      }

      if (totalResponse.statusCode == 200) {
        final totalData = jsonDecode(totalResponse.body);
        setState(() {
          _totalDepense = (totalData['totalDepense'] ?? 0).toDouble();
        });
      }

      setState(() => _isLoading = false);
    } catch (e) {
      setState(() {
        _error = 'Erreur: $e';
        _isLoading = false;
      });
    }
  }

  Future<void> _deleteDepense(int id) async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Confirmation'),
        content: const Text('Voulez-vous vraiment supprimer cette dépense ?'),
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
        '${ApiEndpoints.depenses}/$id',
      );

      if (response.statusCode == 200) {
        _fetchDepenses();
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(const SnackBar(content: Text('Dépense supprimée')));
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Erreur lors de la suppression')),
        );
      }
    } catch (e) {
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('Erreur: $e')));
    }
  }

  List<dynamic> get _filteredDepenses {
    if (_searchQuery.isEmpty) return _depenses;
    return _depenses.where((d) {
      final description = d['description']?.toLowerCase() ?? '';
      final type = d['type']?['nom']?.toLowerCase() ?? '';
      final query = _searchQuery.toLowerCase();
      return description.contains(query) || type.contains(query);
    }).toList();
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
          preferredSize: const Size.fromHeight(80),
          child: Padding(
            padding: const EdgeInsets.all(8.0),
            child: TextField(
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
          ),
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () async {
          final result = await Navigator.push(
            context,
            MaterialPageRoute(builder: (context) => const DepenseForm()),
          );
          if (result == true) _fetchDepenses();
        },
        child: const Icon(Icons.add),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? Center(child: Text(_error!))
          : Column(
              children: [
                _buildTotalCard(),
                Expanded(
                  child: _filteredDepenses.isEmpty
                      ? const Center(child: Text('Aucune dépense'))
                      : ListView.builder(
                          padding: const EdgeInsets.all(12),
                          itemCount: _filteredDepenses.length,
                          itemBuilder: (context, index) {
                            final depense = _filteredDepenses[index];
                            return Card(
                              margin: const EdgeInsets.only(bottom: 12),
                              child: InkWell(
                                onTap: () async {
                                  final result = await Navigator.push(
                                    context,
                                    MaterialPageRoute(
                                      builder: (context) => DepenseDetails(
                                        depenseId: depense['id'],
                                      ),
                                    ),
                                  );
                                  if (result == true) _fetchDepenses();
                                },
                                borderRadius: BorderRadius.circular(12),
                                child: Padding(
                                  padding: const EdgeInsets.all(12),
                                  child: Row(
                                    children: [
                                      Container(
                                        width: 50,
                                        height: 50,
                                        decoration: BoxDecoration(
                                          color: Colors.red.shade100,
                                          borderRadius: BorderRadius.circular(
                                            25,
                                          ),
                                        ),
                                        child: const Icon(
                                          Icons.money_off,
                                          color: Colors.red,
                                        ),
                                      ),
                                      const SizedBox(width: 12),
                                      Expanded(
                                        child: Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.start,
                                          children: [
                                            Text(
                                              depense['type']?['nom'] ??
                                                  'Sans type',
                                              style: const TextStyle(
                                                fontSize: 16,
                                                fontWeight: FontWeight.bold,
                                              ),
                                            ),
                                            if (depense['description'] != null)
                                              Text(
                                                depense['description'],
                                                style: const TextStyle(
                                                  fontSize: 12,
                                                  color: Colors.grey,
                                                ),
                                                maxLines: 1,
                                                overflow: TextOverflow.ellipsis,
                                              ),
                                            Text(
                                              '${depense['montant']} FCFA',
                                              style: TextStyle(
                                                fontSize: 14,
                                                fontWeight: FontWeight.w500,
                                                color: Colors.red.shade700,
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                      Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.end,
                                        children: [
                                          Text(
                                            _formatDate(depense['createdAt']),
                                            style: const TextStyle(
                                              fontSize: 10,
                                              color: Colors.grey,
                                            ),
                                          ),
                                          const SizedBox(height: 4),
                                          IconButton(
                                            icon: const Icon(
                                              Icons.delete,
                                              size: 20,
                                              color: Colors.red,
                                            ),
                                            onPressed: () =>
                                                _deleteDepense(depense['id']),
                                          ),
                                        ],
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            );
                          },
                        ),
                ),
              ],
            ),
      bottomNavigationBar: const AppBottomNavigation(currentIndex: 4),
    );
  }

  Widget _buildTotalCard() {
    return Container(
      margin: const EdgeInsets.all(12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: const [Color(0xFF7B1FA2), Color(0xFFBA68C8)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          const Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Dépense Totale', style: TextStyle(color: Colors.white70)),
              Text(
                'Toutes périodes',
                style: TextStyle(color: Colors.white54, fontSize: 12),
              ),
            ],
          ),
          Text(
            '${_totalDepense.toStringAsFixed(0)} FCFA',
            style: const TextStyle(
              color: Colors.white,
              fontSize: 24,
              fontWeight: FontWeight.bold,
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
}
