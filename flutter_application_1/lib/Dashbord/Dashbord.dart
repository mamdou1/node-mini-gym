import 'package:flutter/material.dart';
import 'dart:convert';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';
import '../components/AppBottomNavigation.dart';
import '../components/GymHeaderActions.dart';
import '../components/GymMoreMenu.dart';
import '../components/GymNotificationBell.dart';

class DashboardPage extends StatefulWidget {
  const DashboardPage({super.key});

  @override
  State<DashboardPage> createState() => _DashboardPageState();
}

class _DashboardPageState extends State<DashboardPage> {
  Map<String, dynamic> _stats = {
    'totalMembres': 0,
    'totalAbonnements': 0,
    'totalRevenu': 0,
    'totalDepense': 0,
    'abonnementsActifs': 0,
    'abonnementsBientotExpires': 0,
    'abonnementsExpires': 0,
    'membresAJour': 0,
  };
  bool _isLoading = true;
  String? _userName;
  String? _userRole;

  @override
  void initState() {
    super.initState();
    _loadDashboard();
  }

  Future<void> _loadDashboard() async {
    setState(() => _isLoading = true);

    try {
      final [
        meResponse,
        membresResponse,
        abonnementsResponse,
        revenuResponse,
        depenseResponse,
        allAbonnementsResponse,
      ] = await Future.wait([
        ApiService().get(ApiEndpoints.userMe),
        ApiService().get(ApiEndpoints.totalMembres),
        ApiService().get(ApiEndpoints.abonnementTotal),
        ApiService().get(ApiEndpoints.revenuTotal),
        ApiService().get(ApiEndpoints.depenseTotal),
        ApiService().get(ApiEndpoints.abonnements),
      ]);

      if (meResponse.statusCode == 200) {
        final me = jsonDecode(meResponse.body);
        setState(() {
          _userName = '${me['prenom']} ${me['nom']}';
          _userRole = me['role'];
        });
      }

      if (membresResponse.statusCode == 200) {
        final membres = jsonDecode(membresResponse.body);
        setState(() {
          _stats['totalMembres'] = membres['totalMembres'] ?? 0;
        });
      }

      if (abonnementsResponse.statusCode == 200) {
        final abonnements = jsonDecode(abonnementsResponse.body);
        setState(() {
          _stats['totalAbonnements'] = abonnements['totalAbonnements'] ?? 0;
        });
      }

      if (revenuResponse.statusCode == 200) {
        final revenu = jsonDecode(revenuResponse.body);
        setState(() {
          _stats['totalRevenu'] = revenu['totalRevenu'] ?? 0;
        });
      }

      if (depenseResponse.statusCode == 200) {
        final depense = jsonDecode(depenseResponse.body);
        setState(() {
          _stats['totalDepense'] = depense['totalDepense'] ?? 0;
        });
      }

      if (allAbonnementsResponse.statusCode == 200) {
        final abonnements = jsonDecode(allAbonnementsResponse.body) as List;
        final now = DateTime.now();
        final soonLimit = now.add(const Duration(days: 7));
        var actifs = 0;
        var bientotExpires = 0;
        var expires = 0;
        final membresAJour = <dynamic>{};

        for (final abonnement in abonnements) {
          final end = DateTime.tryParse(
            abonnement['date_fin']?.toString() ?? '',
          );
          final status = abonnement['status_abonnement']?.toString();
          final isCurrent =
              status == 'EN_COURS' && end != null && !end.isBefore(now);

          if (!isCurrent) {
            expires++;
          } else {
            actifs++;
            membresAJour.add(abonnement['membre_id']);
            if (!end.isAfter(soonLimit)) bientotExpires++;
          }
        }

        setState(() {
          _stats['abonnementsActifs'] = actifs;
          _stats['abonnementsBientotExpires'] = bientotExpires;
          _stats['abonnementsExpires'] = expires;
          _stats['membresAJour'] = membresAJour
              .where((id) => id != null)
              .length;
        });
      }

      setState(() => _isLoading = false);
    } catch (e) {
      setState(() => _isLoading = false);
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
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _loadDashboard,
              child: SingleChildScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildWelcomeCard(),
                    const SizedBox(height: 20),
                    _buildStatCards(),
                    const SizedBox(height: 20),
                    _buildSubscriptionSummary(),
                    const SizedBox(height: 20),
                    _buildQuickActions(),
                  ],
                ),
              ),
            ),
      bottomNavigationBar: const AppBottomNavigation(currentIndex: 0),
    );
  }

  Widget _buildWelcomeCard() {
    return Card(
      elevation: 4,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          gradient: LinearGradient(
            colors: [Color(0xFF7B1FA2), Color(0xFFBA68C8)],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
          borderRadius: BorderRadius.circular(16),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Bonjour, $_userName !',
              style: const TextStyle(
                color: Colors.white,
                fontSize: 22,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              _getRoleWelcomeMessage(_userRole ?? ''),
              style: const TextStyle(color: Colors.white70, fontSize: 14),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStatCards() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Statistiques',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 12),
        GridView.count(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          crossAxisCount: 2,
          mainAxisSpacing: 12,
          crossAxisSpacing: 12,
          childAspectRatio: 1.5,
          children: [
            _StatCard(
              title: 'Total Membres',
              value: _stats['totalMembres'].toString(),
              icon: Icons.people,
              color: Colors.blue,
              onTap: () => Navigator.pushNamed(context, '/users'),
            ),
            _StatCard(
              title: 'Membres à jour',
              value: _stats['membresAJour'].toString(),
              icon: Icons.verified,
              color: Colors.green,
              onTap: () => Navigator.pushNamed(context, '/abonnements'),
            ),
            _StatCard(
              title: 'Revenu Total',
              value: '${_formatNumber(_stats['totalRevenu'])} FCFA',
              icon: Icons.trending_up,
              color: Colors.orange,
              onTap: () => Navigator.pushNamed(context, '/revenus'),
            ),
            _StatCard(
              title: 'Dépense Totale',
              value: '${_formatNumber(_stats['totalDepense'])} FCFA',
              icon: Icons.trending_down,
              color: Colors.red,
              onTap: () => Navigator.pushNamed(context, '/depenses'),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildSubscriptionSummary() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'État des abonnements',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 12),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: [
              _SubscriptionSummaryCard(
                title: 'Bientôt expirés',
                value: _stats['abonnementsBientotExpires'].toString(),
                icon: Icons.schedule,
              ),
              const SizedBox(width: 12),
              _SubscriptionSummaryCard(
                title: 'Déjà expirés',
                value: _stats['abonnementsExpires'].toString(),
                icon: Icons.event_busy,
              ),
              const SizedBox(width: 12),
              _SubscriptionSummaryCard(
                title: 'Abonnements actifs',
                value: _stats['abonnementsActifs'].toString(),
                icon: Icons.check_circle,
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildQuickActions() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Actions rapides',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 12),
        Wrap(
          spacing: 12,
          runSpacing: 12,
          children: [
            _ActionButton(
              label: 'Nouveau membre',
              icon: Icons.person_add,
              color: Colors.blue,
              onTap: () => Navigator.pushNamed(context, '/user-form'),
            ),
            _ActionButton(
              label: 'Nouvel abonnement',
              icon: Icons.subscriptions,
              color: Colors.green,
              onTap: () => Navigator.pushNamed(context, '/abonnement-form'),
            ),
            _ActionButton(
              label: 'Nouvelle cotisation',
              icon: Icons.payment,
              color: Colors.orange,
              onTap: () => Navigator.pushNamed(context, '/cotisation-form'),
            ),
            _ActionButton(
              label: 'Nouvelle dépense',
              icon: Icons.money_off,
              color: Colors.red,
              onTap: () => Navigator.pushNamed(context, '/depense-form'),
            ),
            _ActionButton(
              label: 'Nouveau revenu',
              icon: Icons.attach_money,
              color: Colors.teal,
              onTap: () => Navigator.pushNamed(context, '/revenu-form'),
            ),
          ],
        ),
      ],
    );
  }

  String _getRoleWelcomeMessage(String role) {
    switch (role) {
      case 'ADMIN':
        return 'Bienvenue sur votre tableau de bord administrateur.';
      case 'MEMBRE_AUTHORIZE':
        return 'Bienvenue sur votre espace de gestion.';
      default:
        return 'Bienvenue sur votre espace membre.';
    }
  }

  String _formatNumber(num? number) {
    if (number == null) return '0';
    if (number >= 1000000) {
      return '${(number / 1000000).toStringAsFixed(1)}M';
    } else if (number >= 1000) {
      return '${(number / 1000).toStringAsFixed(0)}k';
    }
    return number.toStringAsFixed(0);
  }
}

class _SubscriptionSummaryCard extends StatelessWidget {
  final String title;
  final String value;
  final IconData icon;

  const _SubscriptionSummaryCard({
    required this.title,
    required this.value,
    required this.icon,
  });

  @override
  Widget build(BuildContext context) {
    const purple = Color(0xFF9C27B0);
    return SizedBox(
      width: 180,
      child: Card(
        elevation: 2,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              CircleAvatar(
                backgroundColor: const Color(0xFFF3E5F5),
                foregroundColor: purple,
                child: Icon(icon),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      value,
                      style: const TextStyle(
                        fontSize: 22,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    Text(
                      title,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(fontSize: 12),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final String title;
  final String value;
  final IconData icon;
  final Color color;
  final VoidCallback? onTap;

  const _StatCard({
    required this.title,
    required this.value,
    required this.icon,
    required this.color,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(
                      title,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        color: Colors.grey.shade600,
                        fontSize: 12,
                        height: 1.15,
                      ),
                    ),
                  ),
                  const SizedBox(width: 6),
                  Icon(icon, size: 24, color: color),
                ],
              ),
              Text(
                value,
                style: const TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                ),
                overflow: TextOverflow.ellipsis,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _ActionButton extends StatelessWidget {
  final String label;
  final IconData icon;
  final Color color;
  final VoidCallback onTap;

  const _ActionButton({
    required this.label,
    required this.icon,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return ElevatedButton.icon(
      onPressed: onTap,
      icon: Icon(icon, size: 18),
      label: Text(label),
      style: ElevatedButton.styleFrom(
        backgroundColor: color,
        foregroundColor: Colors.white,
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
      ),
    );
  }
}
