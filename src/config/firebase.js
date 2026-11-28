// src/config/firebase.js
// ─────────────────────────────────────────────────────────────
// Replace every value below with your own Firebase project keys.
// Firebase Console → Project Settings → Your Apps → Web App
// ─────────────────────────────────────────────────────────────
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyD3R0IpWbelgrLas7MDutXoSy0TucmN9lY",
  authDomain: "hbplus-auth2026.firebaseapp.com",
  projectId: "hbplus-auth2026",
  storageBucket: "hbplus-auth2026.firebasestorage.app",
  messagingSenderId: "978137734210",
  appId: "1:978137734210:web:1f4ede02998fe43af321db",
  measurementId: "G-CBS4WG6DQ2",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Force account picker every time
googleProvider.setCustomParameters({ prompt: 'select_account' });
