// src/screens/LoginScreen.js
import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Pressable,
  ScrollView,
  StatusBar,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { ALLOWED_DOMAIN } from '../config/domain';

/* Brand palette, sampled from the HB+ website:
   white page, warm sand panels, rust primary, near-black type. */
const BRAND = {
  page: '#FFFFFF',
  sand: '#F4F1E9',
  sandDeep: '#E9E4D6',
  rust: '#A33D1E',
  rustPressed: '#8A3218',
  ink: '#1B1A18',
  muted: '#6B6862',
  line: '#E4E0D5',
  errorBg: '#FBEDE8',
  errorText: '#8A2E14',
};

const WIDE_BREAKPOINT = 820;

export default function LoginScreen() {
  const { error, setError } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_BREAKPOINT;
  const styles = useMemo(() => createStyles(isWide), [isWide]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={BRAND.page} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.layout}>
          {/* Brand / welcome */}
          <View style={styles.intro}>
            <Text style={styles.wordmark} accessibilityRole="header">
              HB<Text style={styles.wordmarkPlus}>+</Text>
            </Text>
            <Text style={styles.headline}>
              {isWide ? 'Your team’s wellness workspace,\nin one place.' : 'Your team’s wellness workspace.'}
            </Text>
            <Text style={styles.lead}>
              Sign in to see your sessions, programs and everything your care team has set up for you.
            </Text>
          </View>

          {/* Sign-in panel */}
          <View style={styles.panel}>
            <Text style={styles.panelTitle}>Welcome back</Text>
            <Text style={styles.panelSubtitle}>
              Continue with your {ALLOWED_DOMAIN} Google account.
            </Text>

            {error ? (
              <View style={styles.errorBox} accessibilityRole="alert">
                <Text style={styles.errorText}>{error}</Text>
                <Pressable
                  onPress={() => setError(null)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel="Dismiss message"
                  style={({ pressed }) => [styles.errorDismiss, pressed && { opacity: 0.6 }]}
                >
                  <Text style={styles.errorDismissText}>Dismiss</Text>
                </Pressable>
              </View>
            ) : null}

            <View style={styles.buttonWrap}>
              <GoogleSignInButton />
            </View>

            <Text style={styles.hint}>
              Can’t sign in? Check that you’re using your {ALLOWED_DOMAIN} address, not a personal one.
            </Text>
          </View>
        </View>

        <Text style={styles.footer}>
          {'\u00A9'} {new Date().getFullYear()} HBPlus
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (isWide) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: BRAND.page,
      paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    },
    scroll: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: isWide ? 48 : 24,
      paddingVertical: 32,
    },
    layout: {
      width: '100%',
      maxWidth: 1000,
      flexDirection: isWide ? 'row' : 'column',
      alignItems: isWide ? 'center' : 'stretch',
      gap: isWide ? 64 : 32,
    },

    intro: { flex: isWide ? 1 : undefined, gap: 16 },
    wordmark: {
      color: BRAND.ink,
      fontSize: 40,
      fontWeight: '700',
      letterSpacing: -1,
      marginBottom: isWide ? 24 : 8,
    },
    wordmarkPlus: { color: BRAND.rust },
    headline: {
      color: BRAND.ink,
      fontSize: isWide ? 38 : 28,
      lineHeight: isWide ? 46 : 36,
      fontWeight: '500',
      letterSpacing: -0.5,
    },
    lead: {
      color: BRAND.muted,
      fontSize: 16,
      lineHeight: 25,
      maxWidth: 440,
    },

    panel: {
      flex: isWide ? 1 : undefined,
      width: isWide ? undefined : '100%',
      maxWidth: isWide ? 440 : undefined,
      backgroundColor: BRAND.sand,
      borderRadius: 24,
      padding: isWide ? 36 : 28,
      gap: 16,
    },
    panelTitle: {
      color: BRAND.ink,
      fontSize: 24,
      fontWeight: '600',
      letterSpacing: -0.3,
    },
    panelSubtitle: {
      color: BRAND.muted,
      fontSize: 15,
      lineHeight: 22,
      marginBottom: 4,
    },

    errorBox: {
      backgroundColor: BRAND.errorBg,
      borderLeftWidth: 3,
      borderLeftColor: BRAND.rust,
      borderRadius: 8,
      paddingVertical: 12,
      paddingHorizontal: 14,
      gap: 6,
    },
    errorText: { color: BRAND.errorText, fontSize: 14, lineHeight: 20 },
    errorDismiss: { alignSelf: 'flex-start' },
    errorDismissText: {
      color: BRAND.rust,
      fontSize: 13,
      fontWeight: '600',
      textDecorationLine: 'underline',
    },

    buttonWrap: { marginTop: 4 },

    hint: {
      color: BRAND.muted,
      fontSize: 13,
      lineHeight: 19,
      marginTop: 4,
    },

    footer: {
      color: BRAND.muted,
      fontSize: 12,
      marginTop: 40,
    },
  });