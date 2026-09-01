import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import '../Api/Endpoint.dart';
import '../Api/ApiService.dart';

class NotificationPage extends StatefulWidget {
  const NotificationPage({super.key});

  @override
  State<NotificationPage> createState() => _NotificationPageState();
}

class _NotificationPageState extends State<NotificationPage> {
  List<dynamic> _notifications = [];
  bool _isLoading = true;
  String? _error;
  String _filterType = 'TOUS';

  @override
  void initState() {
    super.initState();
    _fetchNotifications();
  }

  Future<void> _fetchNotifications() async {
    setState(() => _isLoading = true);

    try {
      final response = await ApiService().get(ApiEndpoints.notifications);

      if (response.statusCode == 200) {
        setState(() {
          _notifications = jsonDecode(response.body);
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

  Future<void> _markAsRead(int id) async {
    try {
      final response = await ApiService().patch(
        ApiEndpoints.notificationRead(id),
        {},
      );

      if (response.statusCode == 200) {
        _fetchNotifications();
      }
    } catch (e) {
      // Ignorer l'erreur
    }
  }

  Future<void> _deleteNotification(int id) async {
    try {
      final response = await ApiService().delete(
        '${ApiEndpoints.notifications}/$id',
      );

      if (response.statusCode == 200) {
        _fetchNotifications();
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(const SnackBar(content: Text('Notification supprimée')));
      }
    } catch (e) {
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('Erreur: $e')));
    }
  }

  Future<void> _markAllAsRead() async {
    for (var notif in _notifications.where((n) => n['est_lu'] == false)) {
      await _markAsRead(notif['id']);
    }
  }

  List<dynamic> get _filteredNotifications {
    if (_filterType == 'TOUS') return _notifications;
    return _notifications
        .where((n) => n['type_notification'] == _filterType)
        .toList();
  }

  IconData _getTypeIcon(String type) {
    switch (type) {
      case 'ABONNEMENT':
        return Icons.subscriptions;
      case 'COTISATION':
        return Icons.payment;
      case 'DEPENSE':
        return Icons.money_off;
      case 'REVENU':
        return Icons.attach_money;
      default:
        return Icons.notifications;
    }
  }

  Color _getTypeColor(String type) {
    switch (type) {
      case 'ABONNEMENT':
        return Colors.blue;
      case 'COTISATION':
        return Colors.orange;
      case 'DEPENSE':
        return Colors.red;
      case 'REVENU':
        return Colors.green;
      default:
        return Colors.grey;
    }
  }

  String _formatDate(String dateString) {
    final date = DateTime.parse(dateString);
    final now = DateTime.now();
    final difference = now.difference(date);

    if (difference.inDays > 7) {
      return '${date.day}/${date.month}/${date.year}';
    } else if (difference.inDays > 0) {
      return 'il y a ${difference.inDays} jour${difference.inDays > 1 ? 's' : ''}';
    } else if (difference.inHours > 0) {
      return 'il y a ${difference.inHours} heure${difference.inHours > 1 ? 's' : ''}';
    } else if (difference.inMinutes > 0) {
      return 'il y a ${difference.inMinutes} minute${difference.inMinutes > 1 ? 's' : ''}';
    } else {
      return 'à l\'instant';
    }
  }

  @override
  Widget build(BuildContext context) {
    final unreadCount = _notifications
        .where((n) => n['est_lu'] == false)
        .length;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        backgroundColor: Colors.blue.shade700,
        foregroundColor: Colors.white,
        actions: [
          if (unreadCount > 0)
            IconButton(
              icon: const Icon(Icons.done_all),
              onPressed: _markAllAsRead,
              tooltip: 'Tout marquer comme lu',
            ),
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _fetchNotifications,
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? Center(child: Text(_error!))
          : Column(
              children: [
                if (unreadCount > 0)
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(vertical: 8),
                    color: Colors.blue.shade50,
                    child: Text(
                      '$unreadCount notification${unreadCount > 1 ? 's' : ''} non lue${unreadCount > 1 ? 's' : ''}',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: Colors.blue.shade700),
                    ),
                  ),
                _buildFilterChips(),
                Expanded(
                  child: _filteredNotifications.isEmpty
                      ? const Center(child: Text('Aucune notification'))
                      : ListView.builder(
                          padding: const EdgeInsets.all(12),
                          itemCount: _filteredNotifications.length,
                          itemBuilder: (context, index) {
                            final notif = _filteredNotifications[index];
                            final isRead = notif['est_lu'] == true;

                            return Card(
                              elevation: isRead ? 1 : 2,
                              color: isRead ? null : Colors.blue.shade50,
                              margin: const EdgeInsets.only(bottom: 12),
                              child: InkWell(
                                onTap: () => _markAsRead(notif['id']),
                                borderRadius: BorderRadius.circular(12),
                                child: Dismissible(
                                  key: Key(notif['id'].toString()),
                                  background: Container(
                                    color: Colors.red,
                                    alignment: Alignment.centerRight,
                                    padding: const EdgeInsets.only(right: 20),
                                    child: const Icon(
                                      Icons.delete,
                                      color: Colors.white,
                                    ),
                                  ),
                                  direction: DismissDirection.endToStart,
                                  onDismissed: (_) =>
                                      _deleteNotification(notif['id']),
                                  child: Padding(
                                    padding: const EdgeInsets.all(12),
                                    child: Row(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        CircleAvatar(
                                          backgroundColor: _getTypeColor(
                                            notif['type_notification'],
                                          ).withOpacity(0.2),
                                          child: Icon(
                                            _getTypeIcon(
                                              notif['type_notification'],
                                            ),
                                            color: _getTypeColor(
                                              notif['type_notification'],
                                            ),
                                            size: 20,
                                          ),
                                        ),
                                        const SizedBox(width: 12),
                                        Expanded(
                                          child: Column(
                                            crossAxisAlignment:
                                                CrossAxisAlignment.start,
                                            children: [
                                              Row(
                                                mainAxisAlignment:
                                                    MainAxisAlignment
                                                        .spaceBetween,
                                                children: [
                                                  Expanded(
                                                    child: Text(
                                                      notif['titre'] ??
                                                          'Notification',
                                                      style: TextStyle(
                                                        fontWeight: isRead
                                                            ? FontWeight.normal
                                                            : FontWeight.bold,
                                                        fontSize: 14,
                                                      ),
                                                    ),
                                                  ),
                                                  Text(
                                                    _formatDate(
                                                      notif['date_envoi'],
                                                    ),
                                                    style: const TextStyle(
                                                      fontSize: 10,
                                                      color: Colors.grey,
                                                    ),
                                                  ),
                                                ],
                                              ),
                                              const SizedBox(height: 4),
                                              Text(
                                                notif['contenu'] ?? '',
                                                style: TextStyle(
                                                  fontSize: 12,
                                                  color: isRead
                                                      ? Colors.grey.shade600
                                                      : Colors.black87,
                                                ),
                                                maxLines: 2,
                                                overflow: TextOverflow.ellipsis,
                                              ),
                                              if (notif['gym'] != null)
                                                Text(
                                                  notif['gym']['nom'],
                                                  style: const TextStyle(
                                                    fontSize: 10,
                                                    color: Colors.grey,
                                                  ),
                                                ),
                                            ],
                                          ),
                                        ),
                                        if (!isRead)
                                          Container(
                                            width: 8,
                                            height: 8,
                                            decoration: const BoxDecoration(
                                              color: Colors.blue,
                                              shape: BoxShape.circle,
                                            ),
                                          ),
                                      ],
                                    ),
                                  ),
                                ),
                              ),
                            );
                          },
                        ),
                ),
              ],
            ),
    );
  }

  Widget _buildFilterChips() {
    final types = ['TOUS', 'ABONNEMENT', 'COTISATION', 'DEPENSE', 'REVENU'];

    final labels = {
      'TOUS': 'Tous',
      'ABONNEMENT': 'Abonnement',
      'COTISATION': 'Cotisation',
      'DEPENSE': 'Dépense',
      'REVENU': 'Revenu',
    };

    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      child: Row(
        children: types.map((type) {
          final count = type == 'TOUS'
              ? _notifications.length
              : _notifications
                    .where((n) => n['type_notification'] == type)
                    .length;

          return Padding(
            padding: const EdgeInsets.only(right: 8),
            child: FilterChip(
              label: Text('${labels[type]} ($count)'),
              selected: _filterType == type,
              onSelected: (selected) {
                setState(() {
                  _filterType = selected ? type : 'TOUS';
                });
              },
              backgroundColor: Colors.grey.shade200,
              selectedColor: _getTypeColor(
                type == 'TOUS' ? 'ABONNEMENT' : type,
              ).withOpacity(0.2),
              checkmarkColor: _getTypeColor(
                type == 'TOUS' ? 'ABONNEMENT' : type,
              ),
            ),
          );
        }).toList(),
      ),
    );
  }
}
