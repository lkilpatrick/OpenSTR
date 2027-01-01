import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';

const _accessTokenKey = 'openstr_access_token';

class StorageService {
  static final StorageService _instance = StorageService._();
  factory StorageService() => _instance;
  StorageService._();

  final _secureStorage = const FlutterSecureStorage();

  /// Last token read or written, for places that need it synchronously
  /// (for example image requests, which must send the Authorization header).
  String? _cachedToken;
  String? get cachedAccessToken => _cachedToken;

  Future<void> saveAccessToken(String token) async {
    _cachedToken = token;
    if (kIsWeb) {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_accessTokenKey, token);
    } else {
      await _secureStorage.write(key: _accessTokenKey, value: token);
    }
  }

  Future<String?> getAccessToken() async {
    if (kIsWeb) {
      final prefs = await SharedPreferences.getInstance();
      _cachedToken = prefs.getString(_accessTokenKey);
    } else {
      _cachedToken = await _secureStorage.read(key: _accessTokenKey);
    }
    return _cachedToken;
  }

  Future<void> clearAccessToken() async {
    _cachedToken = null;
    if (kIsWeb) {
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove(_accessTokenKey);
    } else {
      await _secureStorage.delete(key: _accessTokenKey);
    }
  }
}
