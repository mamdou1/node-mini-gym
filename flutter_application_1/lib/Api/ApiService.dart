import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import 'Endpoint.dart';

class ApiService {
  static final ApiService _instance = ApiService._internal();
  factory ApiService() => _instance;
  ApiService._internal();

  String? _accessToken;
  String? _refreshToken;

  Future<void> saveTokens(String accessToken, String refreshToken) async {
    _accessToken = accessToken;
    _refreshToken = refreshToken;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('accessToken', accessToken);
    await prefs.setString('refreshToken', refreshToken);
  }

  Future<void> loadTokens() async {
    final prefs = await SharedPreferences.getInstance();
    _accessToken = prefs.getString('accessToken');
    _refreshToken = prefs.getString('refreshToken');
  }

  Future<void> clearTokens() async {
    _accessToken = null;
    _refreshToken = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('accessToken');
    await prefs.remove('refreshToken');
  }

  String? get accessToken => _accessToken;
  String? get refreshToken => _refreshToken;

  Future<Map<String, String>> _getHeaders({bool withAuth = true}) async {
    final headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (withAuth && _accessToken != null) {
      headers['Authorization'] = 'Bearer $_accessToken';
    }

    return headers;
  }

  Future<Map<String, String>> getHeaders({bool withAuth = true}) async {
    return _getHeaders(withAuth: withAuth);
  }

  Future<http.Response> get(String url, {bool withAuth = true}) async {
    final headers = await _getHeaders(withAuth: withAuth);
    final response = await http.get(Uri.parse(url), headers: headers);

    if (response.statusCode == 401 && withAuth) {
      final refreshed = await _refreshTokenIfNeeded();
      if (refreshed) {
        return get(url, withAuth: withAuth);
      }
    }

    return response;
  }

  Future<http.Response> post(
    String url,
    dynamic body, {
    bool withAuth = true,
  }) async {
    final headers = await _getHeaders(withAuth: withAuth);
    final response = await http.post(
      Uri.parse(url),
      headers: headers,
      body: jsonEncode(body),
    );

    if (response.statusCode == 401 && withAuth) {
      final refreshed = await _refreshTokenIfNeeded();
      if (refreshed) {
        return post(url, body, withAuth: withAuth);
      }
    }

    return response;
  }

  Future<http.Response> put(
    String url,
    dynamic body, {
    bool withAuth = true,
  }) async {
    final headers = await _getHeaders(withAuth: withAuth);
    final response = await http.put(
      Uri.parse(url),
      headers: headers,
      body: jsonEncode(body),
    );

    if (response.statusCode == 401 && withAuth) {
      final refreshed = await _refreshTokenIfNeeded();
      if (refreshed) {
        return put(url, body, withAuth: withAuth);
      }
    }

    return response;
  }

  Future<http.Response> patch(
    String url,
    dynamic body, {
    bool withAuth = true,
  }) async {
    final headers = await _getHeaders(withAuth: withAuth);
    final response = await http.patch(
      Uri.parse(url),
      headers: headers,
      body: jsonEncode(body),
    );

    if (response.statusCode == 401 && withAuth) {
      final refreshed = await _refreshTokenIfNeeded();
      if (refreshed) {
        return patch(url, body, withAuth: withAuth);
      }
    }

    return response;
  }

  Future<http.Response> delete(String url, {bool withAuth = true}) async {
    final headers = await _getHeaders(withAuth: withAuth);
    final response = await http.delete(Uri.parse(url), headers: headers);

    if (response.statusCode == 401 && withAuth) {
      final refreshed = await _refreshTokenIfNeeded();
      if (refreshed) {
        return delete(url, withAuth: withAuth);
      }
    }

    return response;
  }

  Future<bool> _refreshTokenIfNeeded() async {
    if (_refreshToken == null) return false;

    try {
      final response = await http.post(
        Uri.parse(ApiEndpoints.refreshToken),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'token': _refreshToken}),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        final newAccessToken = data['accessToken'];
        await saveTokens(newAccessToken, _refreshToken!);
        return true;
      } else {
        await clearTokens();
        return false;
      }
    } catch (e) {
      await clearTokens();
      return false;
    }
  }
}
