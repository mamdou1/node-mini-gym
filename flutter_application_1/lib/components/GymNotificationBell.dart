import 'dart:convert';
import 'package:flutter/material.dart';
import '../Api/ApiService.dart';
import '../Api/Endpoint.dart';

class GymNotificationBell extends StatefulWidget {
  const GymNotificationBell({super.key});

  @override
  State<GymNotificationBell> createState() => _GymNotificationBellState();
}

class _GymNotificationBellState extends State<GymNotificationBell> {
  int _unread = 0;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final response = await ApiService().get(ApiEndpoints.notifications);
      if (!mounted || response.statusCode != 200) return;
      final notifications = jsonDecode(response.body) as List<dynamic>;
      setState(() {
        _unread = notifications
            .where(
              (item) =>
                  item['type_notification'] == 'ABONNEMENT' &&
                  item['est_lu'] != true,
            )
            .length;
      });
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    return IconButton(
      tooltip: 'Notifications',
      onPressed: () async {
        await Navigator.pushNamed(context, '/notifications');
        _load();
      },
      icon: Badge(
        isLabelVisible: _unread > 0,
        label: Text(_unread > 99 ? '99+' : '$_unread'),
        child: const Icon(Icons.notifications_outlined),
      ),
    );
  }
}
