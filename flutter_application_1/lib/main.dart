import 'package:flutter/material.dart';
import 'Api/ApiService.dart';
import 'Auth/Login.dart';
import 'Auth/Inscription.dart';
import 'Auth/ForgotPassword.dart';
import 'Auth/ChangePassword.dart';
import 'Dashbord/Dashbord.dart';
import 'User/UserPage.dart';
import 'User/UserForm.dart';
import 'Abonnement/AbonnementPage.dart';
import 'Abonnement/AbonnementForm.dart';
import 'Cotisation/CotisationPage.dart';
import 'Cotisation/CotisationForm.dart';
import 'Revenu/RevenuPage.dart';
import 'Revenu/RevenuForm.dart';
import 'Depense/DepensePage.dart';
import 'Depense/DepenseForm.dart';
import 'Notification/NotificationPage.dart';
import 'Finance/FinancePage.dart';
import 'Trash/TrashPage.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await ApiService().loadTokens();
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Gym Manager',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF9C27B0)),
        scaffoldBackgroundColor: const Color(0xFFFFF8FF),
        appBarTheme: const AppBarTheme(
          backgroundColor: Color(0xFF9C27B0),
          foregroundColor: Colors.white,
        ),
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: const Color(0xFF9C27B0),
            foregroundColor: Colors.white,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(14),
            ),
          ),
        ),
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: const Color(0xFFF5F1F6),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(14),
            borderSide: const BorderSide(color: Color(0xFF9C27B0), width: 2),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(14),
            borderSide: const BorderSide(color: Color(0xFFBA68C8)),
          ),
        ),
        useMaterial3: true,
      ),
      initialRoute: '/',
      routes: {
        '/': (context) => const SplashScreen(),
        '/login': (context) => const LoginPage(),
        '/inscription': (context) => const InscriptionPage(),
        '/forgot-password': (context) => const ForgotPasswordPage(),
        '/change-password': (context) => const ChangePasswordPage(),
        '/dashboard': (context) => const DashboardPage(),
        '/users': (context) => const UserPage(),
        '/user-form': (context) => const UserForm(),
        '/abonnements': (context) => const AbonnementPage(),
        '/abonnement-form': (context) => const AbonnementForm(),
        '/cotisations': (context) => const CotisationPage(),
        '/cotisation-form': (context) => const CotisationForm(),
        '/revenus': (context) => const RevenuPage(),
        '/revenu-form': (context) => const RevenuForm(),
        '/depenses': (context) => const DepensePage(),
        '/depense-form': (context) => const DepenseForm(),
        '/notifications': (context) => const NotificationPage(),
        '/finance': (context) => const FinancePage(),
        '/trash': (context) => const TrashPage(),
      },
    );
  }
}

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> {
  @override
  void initState() {
    super.initState();
    _checkAuth();
  }

  Future<void> _checkAuth() async {
    await Future.delayed(const Duration(seconds: 2));
    final token = ApiService().accessToken;
    if (mounted) {
      Navigator.pushReplacementNamed(
        context,
        token != null ? '/dashboard' : '/login',
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.fitness_center, size: 80, color: Colors.blue.shade700),
            const SizedBox(height: 16),
            const Text(
              'Gym Manager',
              style: TextStyle(fontSize: 28, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            const CircularProgressIndicator(),
          ],
        ),
      ),
    );
  }
}
