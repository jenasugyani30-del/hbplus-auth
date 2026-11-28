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
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // ── Enforce domain on EVERY session restore ──────────
        if (!isAllowedDomain(firebaseUser.email)) {
          await signOut(auth);
          if (typeof window !== 'undefined') {
            window.localStorage.clear();
            window.sessionStorage.clear();
          }
          setUser(null);
          setRole(null);
          setError(
            `Access restricted. Please login using your official domain email (${ALLOWED_DOMAIN}).`
          );
          setLoading(false);
          return;
        }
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

  const signInWithGoogle = async (idToken = null) => {
    setError(null);
    setLoading(true);
    try {
      let result;

      if (Platform.OS === 'web') {
        result = await signInWithPopup(auth, googleProvider);
      } else {
        const credential = GoogleAuthProvider.credential(idToken);
        result = await signInWithCredential(auth, credential);
      }

      const email = result.user.email;

      // ── Domain check — block non @hbplus.fit emails ───────
      if (!isAllowedDomain(email)) {
        await signOut(auth);
        if (typeof window !== 'undefined') {
          window.localStorage.clear();
          window.sessionStorage.clear();
        }
        setUser(null);
        setRole(null);
        setError(
          `Access restricted. Please login using your official domain email (${ALLOWED_DOMAIN}).`
        );
        setLoading(false);
        return false;
      }

      // ── Save user to Firestore ────────────────────────────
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
