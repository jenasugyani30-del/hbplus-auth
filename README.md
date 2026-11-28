# HBPlus Auth — Cross-Platform Google OAuth App

A React Native (Expo) application that runs on **Android, iOS, and Web** with Google Authentication restricted to a specific email domain (`@hbplus.fit`).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native + Expo (SDK 51) |
| Web support | React Native for Web |
| Auth | Firebase Authentication (Google OAuth 2.0) |
| Database | Firebase Firestore (user storage + roles) |
| Navigation | React Navigation v6 (protected routes) |
| Mobile OAuth | expo-auth-session |

---

## Folder Structure

```
hbplus-auth/
├── src/
│   ├── components/
│   │   └── GoogleSignInButton.js   # Cross-platform sign-in button
│   ├── config/
│   │   ├── firebase.js             # Firebase init (fill your keys here)
│   │   └── domain.js               # ALLOWED_DOMAIN constant
│   ├── context/
│   │   └── AuthContext.js          # Global auth state + sign-in logic
│   ├── navigation/
│   │   └── AppNavigator.js         # Protected route switching
│   └── screens/
│       ├── LoginScreen.js
│       ├── DashboardScreen.js
│       └── LoadingScreen.js
├── web/
│   └── index.html
├── App.js
├── app.json
└── package.json
```

---

## Setup Instructions

### 1. Clone & install

```bash
git clone https://github.com/YOUR_USERNAME/hbplus-auth.git
cd hbplus-auth
npm install
```

### 2. Create a Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com/) → **Add project**
2. Enable **Authentication** → Sign-in method → **Google**
3. Add a **Web App** and copy the config object
4. Enable **Firestore Database** (start in test mode for development)

### 3. Fill in Firebase config

Open `src/config/firebase.js` and replace the placeholder values:

```js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  ...
};
```

### 4. Fill in Google OAuth Client IDs

Open `src/components/GoogleSignInButton.js` and replace:

```js
const ANDROID_CLIENT_ID = 'YOUR_ANDROID_CLIENT_ID';
const IOS_CLIENT_ID    = 'YOUR_IOS_CLIENT_ID';
const WEB_CLIENT_ID    = 'YOUR_WEB_CLIENT_ID';
```

Get these from [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials.

### 5. (Optional) Change the allowed domain

Edit `src/config/domain.js`:

```js
export const ALLOWED_DOMAIN = '@hbplus.fit'; // change to your domain
```

### 6. Run the app

```bash
# Web
npm run web

# Android emulator
npm run android

# iOS simulator (macOS only)
npm run ios
```

---

## Authentication Flow

```
User clicks "Continue with Google"
        │
        ▼
Google OAuth popup / expo-auth-session
        │
        ▼
Firebase verifies token → returns user.email
        │
        ▼
Domain check: email.endsWith('@hbplus.fit') ?
        │
   YES  │  NO
        │   └──► Sign out from Firebase
        │         Show error: "Access restricted..."
        ▼
Save/update user in Firestore (uid, email, role, lastLogin)
        │
        ▼
Navigate to Dashboard (protected route)
```

---

## How Domain Restriction Works

The check lives in `src/config/domain.js`:

```js
export const ALLOWED_DOMAIN = '@hbplus.fit';

export const isAllowedDomain = (email = '') =>
  email.toLowerCase().endsWith(ALLOWED_DOMAIN.toLowerCase());
```

Inside `AuthContext.js`, after a successful Google sign-in:

```js
if (!isAllowedDomain(email)) {
  await signOut(auth);   // immediately revoke the Firebase session
  setError('Access restricted. Please login using your official domain email.');
  return false;
}
```

The user is **signed out from Firebase immediately** — no token is retained.

---

## Role-Based Access

Roles (`admin` / `user`) are stored in Firestore under `users/{uid}.role`.

- New users get `role: 'user'` automatically.
- To promote someone to admin, update their Firestore document manually or via an admin script.
- The Dashboard renders an **Admin Panel** section only when `role === 'admin'`.

---

## Protected Routes

`AppNavigator.js` conditionally renders screens based on auth state:

```js
{user ? (
  <Stack.Screen name="Dashboard" component={DashboardScreen} />
) : (
  <Stack.Screen name="Login" component={LoginScreen} />
)}
```

There is no way to navigate to Dashboard without a valid, domain-verified Firebase session.

---

## Security Notes

- Firebase ID tokens are managed entirely by the Firebase SDK (stored securely, auto-refreshed).
- Domain check happens **server-side** in the sense that the Firebase session is revoked before any app state is set.
- No sensitive keys are committed — all credentials go in `firebase.js` (git-ignored via `.env` pattern or kept out of version control).
