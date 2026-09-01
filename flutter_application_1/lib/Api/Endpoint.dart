class ApiEndpoints {
  // Le téléphone et le PC doivent être connectés au même réseau Wi-Fi.
  // Surcharge possible : flutter run --dart-define=API_BASE_URL=http://IP_DU_PC:5000/api
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://192.168.1.7:5000/api',
  );

  // Auth
  static const String inscription = '$baseUrl/auth/inscription';
  static const String connexion = '$baseUrl/auth/connexion';
  static const String deconnexion = '$baseUrl/auth/deconnexion';
  static const String refreshToken = '$baseUrl/auth/refresh';
  static const String forgotPassword = '$baseUrl/auth/forgot-password';
  static const String verifyReset = '$baseUrl/auth/verify-reset-password';
  static const String changeForgotPassword =
      '$baseUrl/auth/change-forgot-password';
  static const String changePassword = '$baseUrl/auth/change-password';
  static const String me = '$baseUrl/auth/me';

  // User
  static const String users = '$baseUrl/user';
  static const String totalMembres = '$baseUrl/user/totalMembre';
  static const String userMe = '$baseUrl/user/me';
  static String updateOwnProfile(int id) => '$baseUrl/user/update-profil/$id';
  static String updateUserByAdmin(int id) =>
      '$baseUrl/user/update-by-admin/$id';

  // Abonnement
  static const String abonnements = '$baseUrl/abonnement';
  static const String ajouterAbonnement = '$baseUrl/abonnement/ajouter';
  static const String abonnementTotal = '$baseUrl/abonnement/abonnement-total';
  static String renouvellement(int id) =>
      '$baseUrl/abonnement/renouvellement/$id';
  static String pause(int id) => '$baseUrl/abonnement/pause/$id';
  static String reprendre(int id) => '$baseUrl/abonnement/reprendre/$id';
  static String resilier(int id) => '$baseUrl/abonnement/resilier/$id';

  // Cotisation
  static const String cotisations = '$baseUrl/cotisation';
  static String payerCotisation(int id) => '$baseUrl/cotisation/payer/$id';
  static String userCotisations(int userId) =>
      '$baseUrl/cotisation/user/$userId';

  // Depense
  static const String depenses = '$baseUrl/depense';
  static const String depenseTotal = '$baseUrl/depense/depense-total';

  // Revenu
  static const String revenus = '$baseUrl/revenu';
  static const String revenuTotal = '$baseUrl/revenu/revenu-total';

  // Gym
  static const String gyms = '$baseUrl/gym';

  // Mode paiement
  static const String modesPaiement = '$baseUrl/mode-paiement';

  // Type
  static const String types = '$baseUrl/type';

  // Notification
  static const String notifications = '$baseUrl/notification';
  static String notificationRead(int id) => '$baseUrl/notification/read/$id';

  // Corbeille
  static const String trash = '$baseUrl/trash';
  static String restoreTrash(int id) => '$baseUrl/trash/$id/restore';
  static String deleteTrashForever(int id) => '$baseUrl/trash/$id';
}
