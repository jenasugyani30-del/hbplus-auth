// src/screens/LoginScreen.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { ALLOWED_DOMAIN } from '../config/domain';

export default function LoginScreen() {
  const { error, setError } = useAuth();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>

        {/* ── Brand ── */}
        <View style={styles.brand}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoInitial}>H</Text>
          </View>
          <Text style={styles.appName}>HBPlus</Text>
          <Text style={styles.tagline}>Secure Workspace Portal</Text>
        </View>

        {/* ── Card ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome Back</Text>
          <Text style={styles.cardSubtitle}>
            Sign in with your {ALLOWED_DOMAIN} account to continue.
          </Text>

          {/* Error banner */}
          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorIcon}>⚠️</Text>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity onPress={() => setError(null)} style={styles.errorClose}>
                <Text style={styles.errorCloseText}>✕</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          <GoogleSignInButton />

          <Text style={styles.hint}>
            Only {ALLOWED_DOMAIN} accounts are permitted.
          </Text>
        </View>

        <Text style={styles.footer}>© {new Date().getFullYear()} HBPlus. All rights reserved.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f0f1a' },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 32,
  },
  brand: { alignItems: 'center', gap: 10 },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#4f46e5',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  logoInitial: { color: '#fff', fontSize: 32, fontWeight: '800' },
  appName: { color: '#ffffff', fontSize: 28, fontWeight: '700', letterSpacing: 1 },
  tagline: { color: '#8b8ba7', fontSize: 14, letterSpacing: 0.5 },

  card: {
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
    padding: 32,
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
    gap: 20,
    borderWidth: 1,
    borderColor: '#2a2a45',
    ...(Platform.OS === 'web' ? { boxShadow: '0 20px 60px rgba(0,0,0,0.4)' } : {}),
  },
  cardTitle: { color: '#ffffff', fontSize: 22, fontWeight: '700' },
  cardSubtitle: { color: '#8b8ba7', fontSize: 14, textAlign: 'center', lineHeight: 20 },

  errorBox: {
    backgroundColor: '#2d1b1b',
    borderColor: '#ef4444',
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    width: '100%',
  },
  errorIcon: { fontSize: 16 },
  errorText: { color: '#fca5a5', fontSize: 13, flex: 1, lineHeight: 18 },
  errorClose: { padding: 2 },
  errorCloseText: { color: '#fca5a5', fontSize: 14, fontWeight: '700' },

  hint: { color: '#4a4a6a', fontSize: 12, textAlign: 'center' },
  footer: { color: '#3a3a5a', fontSize: 12 },
});
