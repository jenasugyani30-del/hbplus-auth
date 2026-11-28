// src/components/GoogleSignInButton.js
import React from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  Platform,
  ActivityIndicator,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { makeRedirectUri } from 'expo-auth-session';
import { useAuth } from '../context/AuthContext';

// Required for web OAuth redirect
WebBrowser.maybeCompleteAuthSession();

// ── Replace with your own OAuth client IDs from Google Cloud Console ──
const ANDROID_CLIENT_ID = '978137734210-4a1avdthss7nb6s81h2cqibsupcp81vd.apps.googleusercontent.com';
const IOS_CLIENT_ID = '978137734210-4a1avdthss7nb6s81h2cqibsupcp81vd.apps.googleusercontent.com';
const WEB_CLIENT_ID = '978137734210-4a1avdthss7nb6s81h2cqibsupcp81vd.apps.googleusercontent.com';

export default function GoogleSignInButton({ disabled: disabledProp = false }) {
  const { signInWithGoogle, loading } = useAuth();

  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: ANDROID_CLIENT_ID,
    iosClientId: IOS_CLIENT_ID,
    webClientId: WEB_CLIENT_ID,
    redirectUri: makeRedirectUri({ useProxy: true }),
  });

  // Handle mobile OAuth response
  React.useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      signInWithGoogle(id_token);
    }
  }, [response]);

  const handlePress = () => {
    if (Platform.OS === 'web') {
      signInWithGoogle(); // uses popup
    } else {
      promptAsync();      // uses expo-auth-session
    }
  };

  return (
    <TouchableOpacity
      style={[styles.button, loading && styles.disabled]}
      onPress={handlePress}
      disabled={loading || !request || disabledProp}
      activeOpacity={0.85}
    >
      {loading ? (
        <ActivityIndicator color="#1a1a2e" size="small" />
      ) : (
        <View style={styles.inner}>
          {/* Google "G" logo */}
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>G</Text>
          </View>
          <Text style={styles.label}>Login with HB Plus Account</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  disabled: { opacity: 0.6 },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoBox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4285F4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a2e',
    letterSpacing: 0.3,
  },
});
