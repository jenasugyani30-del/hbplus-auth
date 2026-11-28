// src/screens/DashboardScreen.js
import React, { useMemo } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, Pressable,
  Image, ScrollView, Alert, Platform, StatusBar, useWindowDimensions,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

const BRAND = {
  page: '#FFFFFF', sand: '#F4F1E9', sandDeep: '#E9E4D6',
  rust: '#A33D1E', ink: '#1B1A18', muted: '#6B6862',
  line: '#E4E0D5', positive: '#2F6B45',
};

const WIDE = 820;
const MAX_W = 1000;
const ROLE_LABEL = { admin: 'Administrator', user: 'Member' };

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function getInitials(name, email) {
  const src = (name || email || '').trim();
  if (!src) return '?';
  const p = src.split(/[\s@.]+/).filter(Boolean);
  return ((p[0]?.[0] ?? '') + (p[1]?.[0] ?? '')).toUpperCase();
}

function Avatar({ user, size }) {
  const base = { width: size, height: size, borderRadius: size / 2 };
  if (user?.photoURL)
    return <Image source={{ uri: user.photoURL }} style={[base, { backgroundColor: BRAND.sandDeep }]} />;
  return (
    <View style={[base, { backgroundColor: BRAND.rust, alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ color: '#fff', fontSize: size * 0.36, fontWeight: '600' }}>
        {getInitials(user?.displayName, user?.email)}
      </Text>
    </View>
  );
}

function Section({ title, children, styles }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.panel}>{children}</View>
    </View>
  );
}

function DetailRow({ label, value, valueColor, last, styles }) {
  return (
    <View style={[styles.row, !last && styles.rowDivider]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, valueColor && { color: valueColor }]} numberOfLines={1} ellipsizeMode="middle">
        {value}
      </Text>
    </View>
  );
}

export default function DashboardScreen({ navigation }) {
  const { user, role, logout } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE;
  const styles = useMemo(() => createStyles(isWide), [isWide]);

  const isAdmin = role === 'admin';
  const domain = user?.email?.split('@')[1] ?? 'Not available';
  const firstName = user?.displayName?.split(' ')[0] ?? 'there';
  const roleLabel = ROLE_LABEL[role] ?? ROLE_LABEL.user;

  // Works on both web and mobile
  const handleSignOut = () => {
    if (Platform.OS === 'web') {
      logout();
    } else {
      Alert.alert('Sign out?', 'You will need to sign in again.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign out', style: 'destructive', onPress: logout },
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={BRAND.page} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>

          {/* Top bar */}
          <View style={styles.topBar}>
            <Text style={styles.wordmark}>
              HB<Text style={styles.wordmarkPlus}>+</Text>
            </Text>
            <Pressable
              onPress={handleSignOut}
              style={({ pressed }) => [styles.signOut, pressed && styles.signOutPressed]}
            >
              <Text style={styles.signOutText}>Sign out</Text>
            </Pressable>
          </View>

          {/* Welcome */}
          <View style={styles.welcome}>
            <Text style={styles.greeting}>{getGreeting()}, {firstName}</Text>
            <Text style={styles.welcomeSub}>
              {isAdmin ? 'Here is your account, plus admin tools.' : 'Here is a quick look at your account.'}
            </Text>
          </View>

          {/* Identity card */}
          <View style={styles.identity}>
            <Avatar user={user} size={isWide ? 72 : 60} />
            <View style={styles.identityText}>
              <Text style={styles.identityName} numberOfLines={1}>{user?.displayName ?? 'Unnamed user'}</Text>
              <Text style={styles.identityEmail} numberOfLines={1}>{user?.email}</Text>
            </View>
            <View style={styles.roleTag}>
              <Text style={styles.roleTagText}>{roleLabel}</Text>
            </View>
          </View>

          {/* Body */}
          <View style={styles.body}>
            <View style={styles.column}>
              <Section title="Account details" styles={styles}>
                <DetailRow label="Email" value={user?.email ?? '-'} styles={styles} />
                <DetailRow label="Organization" value={domain} styles={styles} />
                <DetailRow label="Access level" value={roleLabel} styles={styles} />
                <DetailRow label="Status" value="Verified" valueColor={BRAND.positive} last styles={styles} />
              </Section>
            </View>

            <View style={styles.column}>
              {isAdmin && (
                <Section title="Administration" styles={styles}>
                  <Pressable
                    onPress={() => navigation?.navigate?.('ManageUsers')}
                    style={({ pressed }) => [styles.row, styles.actionRow, styles.rowDivider, pressed && styles.rowPressed]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.actionTitle}>Manage users</Text>
                      <Text style={styles.actionDesc}>Review accounts and change access</Text>
                    </View>
                    <Text style={styles.chevron}>{'\u203A'}</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => navigation?.navigate?.('SystemSettings')}
                    style={({ pressed }) => [styles.row, styles.actionRow, pressed && styles.rowPressed]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.actionTitle}>System settings</Text>
                      <Text style={styles.actionDesc}>Update domain rules and sign-in options</Text>
                    </View>
                    <Text style={styles.chevron}>{'\u203A'}</Text>
                  </Pressable>
                </Section>
              )}
              <Section title="Your account is protected" styles={styles}>
                <View style={styles.note}>
                  <Text style={styles.noteText}>
                    You are signed in with an approved {domain} account, secured with Firebase Authentication.
                  </Text>
                </View>
              </Section>
            </View>
          </View>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (isWide) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: BRAND.page, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  scroll: { alignItems: 'center', paddingHorizontal: isWide ? 48 : 20, paddingTop: 16, paddingBottom: 48 },
  content: { width: '100%', maxWidth: MAX_W, gap: 28 },

  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  wordmark: { color: BRAND.ink, fontSize: 32, fontWeight: '700', letterSpacing: -1 },
  wordmarkPlus: { color: BRAND.rust },
  signOut: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 8, borderWidth: 1, borderColor: BRAND.rust },
  signOutPressed: { backgroundColor: BRAND.rust },
  signOutText: { color: BRAND.rust, fontSize: 14, fontWeight: '600' },

  welcome: { gap: 6 },
  greeting: { color: BRAND.ink, fontSize: isWide ? 36 : 28, fontWeight: '500', letterSpacing: -0.5 },
  welcomeSub: { color: BRAND.muted, fontSize: 16, lineHeight: 24, maxWidth: 520 },

  identity: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: BRAND.sand, borderRadius: 24, padding: isWide ? 28 : 20 },
  identityText: { flex: 1 },
  identityName: { color: BRAND.ink, fontSize: 18, fontWeight: '600' },
  identityEmail: { color: BRAND.muted, fontSize: 14, marginTop: 2 },
  roleTag: { paddingVertical: 5, paddingHorizontal: 12, borderRadius: 8, backgroundColor: BRAND.page },
  roleTagText: { color: BRAND.rust, fontSize: 13, fontWeight: '600' },

  body: { flexDirection: isWide ? 'row' : 'column', gap: 28, alignItems: 'flex-start' },
  column: { flex: isWide ? 1 : undefined, width: isWide ? undefined : '100%', gap: 28 },

  section: { gap: 10 },
  sectionTitle: { color: BRAND.ink, fontSize: 16, fontWeight: '600' },
  panel: { backgroundColor: BRAND.page, borderRadius: 16, borderWidth: 1, borderColor: BRAND.line, overflow: 'hidden' },

  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16, paddingVertical: 15, paddingHorizontal: 18 },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: BRAND.line },
  rowPressed: { backgroundColor: BRAND.sand },
  rowLabel: { color: BRAND.muted, fontSize: 14 },
  rowValue: { color: BRAND.ink, fontSize: 14, fontWeight: '500', flexShrink: 1, textAlign: 'right' },

  actionRow: { paddingVertical: 16 },
  actionTitle: { color: BRAND.ink, fontSize: 15, fontWeight: '500' },
  actionDesc: { color: BRAND.muted, fontSize: 13, marginTop: 2, lineHeight: 18 },
  chevron: { color: BRAND.rust, fontSize: 26, lineHeight: 26 },

  note: { padding: 18 },
  noteText: { color: BRAND.muted, fontSize: 14, lineHeight: 22 },
});
