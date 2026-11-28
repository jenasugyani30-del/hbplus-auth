// src/context/AuthContext.js
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import {
  signInWithPopup,
  signInWithCredential,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider } from '../config/firebase';
import { isAllowedDomain, ALLOWED_DOMAIN } from '../config/domain';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);   // 'admin' | 'user'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ── Listen to Firebase auth state ──────────────────────────
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
        setRole(snap.exists() ? snap.data().role : 'user');
        setUser(firebaseUser);
      } else {
        setUser(null);
        setRole(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  // ── Google Sign-In (Web popup / Mobile credential) ─────────
  const signInWithGoogle = async (idToken = null) => {
    setError(null);
    setLoading(true);
    try {
      let result;

      if (Platform.OS === 'web') {
        result = await signInWithPopup(auth, googleProvider);
      } else {
        // Mobile: caller passes idToken from expo-auth-session
        const credential = GoogleAuthProvider.credential(idToken);
        result = await signInWithCredential(auth, credential);
      }

      const email = result.user.email;

      if (!isAllowedDomain(email)) {
        await signOut(auth);
        setError(
          `Access restricted. Please login using your official domain email (${ALLOWED_DOMAIN}).`
        );
        setLoading(false);
        return false;
      }

      // ── Persist / update user in Firestore ─────────────────
      const userRef = doc(db, 'users', result.user.uid);
      const snap = await getDoc(userRef);
      const assignedRole = snap.exists() ? snap.data().role : 'user';

      await setDoc(
        userRef,
        {
          uid: result.user.uid,
          email,
          displayName: result.user.displayName,
          photoURL: result.user.photoURL,
          role: assignedRole,
          lastLogin: serverTimestamp(),
        },
        { merge: true }
      );

      setRole(assignedRole);
      setLoading(false);
      return true;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      return false;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setRole(null);
    setError(null);
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, error, setError, signInWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
