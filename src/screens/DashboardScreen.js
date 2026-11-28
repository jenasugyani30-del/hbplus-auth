// src/screens/DashboardScreen.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
  ScrollView,
  Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

const ROLE_COLOR = { admin: '#f59e0b', user: '#4f46e5' };
const ROLE_LABEL = { admin: '👑 Admin', user: '👤 User' };

export default function DashboardScreen() {
  const { user, role, logout } = useAuth();

  const stats = [
    { label: 'Role', value: ROLE_LABEL[role] ?? '👤 User' },
    { label: 'Domain', value: user?.email?.split('@')[1] ?? '—' },
    { label: 'Status', value: '✅ Verified' },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* ── Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello,</Text>
            <Text style={styles.name}>{user?.displayName ?? 'User'} 👋</Text>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* ── Profile card ── */}
        <View style={styles.profileCard}>
          {user?.photoURL ? (
            <Image source={{ uri: user.photoURL }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarInitial}>
                {user?.displayName?.[0]?.toUpperCase() ?? 'U'}
              </Text>
            </View>
          )}
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.displayName}</Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
            <View style={[styles.roleBadge, { backgroundColor: ROLE_COLOR[role] ?? '#4f46e5' }]}>
              <Text style={styles.roleBadgeText}>{role?.toUpperCase() ?? 'USER'}</Text>
            </View>
          </View>
        </View>

        {/* ── Stats ── */}
        <View style={styles.statsRow}>
          {stats.map((s) => (
            <View key={s.label} style={styles.statCard}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ── Role-based content ── */}
        {role === 'admin' && (
          <View style={styles.adminPanel}>
            <Text style={styles.adminTitle}>🛡️ Admin Panel</Text>
            <Text style={styles.adminDesc}>
              You have elevated privileges. Manage users and system settings here.
            </Text>
          </View>
        )}

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>🔒 Access Granted</Text>
          <Text style={styles.infoDesc}>
            Your account has been verified as a member of the authorized domain.
            All sessions are secured with Firebase Authentication.
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f0f1a' },
  scroll: { padding: 24, gap: 20 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: { color: '#8b8ba7', fontSize: 14 },
  name: { color: '#ffffff', fontSize: 22, fontWeight: '700' },
  logoutBtn: {
    backgroundColor: '#2a2a45',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#3a3a5a',
  },
  logoutText: { color: '#ef4444', fontWeight: '600', fontSize: 14 },

  profileCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 1,
    borderColor: '#2a2a45',
  },
  avatar: { width: 64, height: 64, borderRadius: 32 },
  avatarFallback: { backgroundColor: '#4f46e5', justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { color: '#fff', fontSize: 26, fontWeight: '700' },
  profileInfo: { flex: 1, gap: 4 },
  profileName: { color: '#ffffff', fontSize: 17, fontWeight: '700' },
  profileEmail: { color: '#8b8ba7', fontSize: 13 },
  roleBadge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingVertical: 3,
    paddingHorizontal: 10,
    marginTop: 4,
  },
  roleBadgeText: { color: '#fff', fontSize: 11, fontWeight: '700', letterSpacing: 1 },

  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#2a2a45',
  },
  statValue: { color: '#ffffff', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  statLabel: { color: '#8b8ba7', fontSize: 11 },

  adminPanel: {
    backgroundColor: '#2d2010',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#f59e0b',
    gap: 6,
  },
  adminTitle: { color: '#f59e0b', fontSize: 16, fontWeight: '700' },
  adminDesc: { color: '#d4a855', fontSize: 13, lineHeight: 18 },

  infoBox: {
    backgroundColor: '#1a1a2e',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#2a2a45',
    gap: 8,
  },
  infoTitle: { color: '#4f46e5', fontSize: 15, fontWeight: '700' },
  infoDesc: { color: '#8b8ba7', fontSize: 13, lineHeight: 20 },
});
