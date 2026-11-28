# HBPlus Auth — Cross-Platform Google OAuth App

A cross-platform application built with **React Native + Expo** that runs on **Android, iOS, and Web** with Google Authentication restricted to a specific email domain (`@hbplus.fit`).

🔗 **Live Demo:** https://hbplus-auth-soqb.netlify.app

---

## Testing Notes

> **For testing purposes**, the allowed domain was temporarily changed to `@gmail.com` to verify the full login → dashboard flow works correctly. The domain has since been restored to `@hbplus.fit` for production.
>
> To test locally with your own Gmail account, change the domain in `src/config/domain.js`:
> ```js
> export const ALLOWED_DOMAIN = '@gmail.com'; // temporary for testing
> ```
> Change it back to `@hbplus.fit` after testing.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native + Expo (SDK 51) |
| Web Support | React Native for Web |
| Authentication | Firebase Authentication (Google OAuth 2.0) |
| Database | Firebase Firestore |
| Navigation | React Navigation v6 |
| Mobile OAuth | expo-auth-session |
| Deployment | Vercel |

---

## Folder Structure

```
hbplus-auth/
├── src/
│   ├── components/
│   │   └── GoogleSignInButton.js   # Cross-platform Google sign-in button
│   ├── config/
│   │   ├── firebase.js             # Firebase initialization
│   │   └── domain.js               # Allowed domain configuration
│   ├── context/
│   │   └── AuthContext.js          # Global auth state management
│   ├── navigation/
│   │   └── AppNavigator.js         # Protected route navigation
│   └── screens/
│       ├── LoginScreen.js          # Login page UI
│       ├── DashboardScreen.js      # Dashboard page UI
│       └── LoadingScreen.js        # Loading spinner screen
├── App.js                          # Root component
├── app.json                        # Expo configuration
├── vercel.json                     # Vercel deployment config
└── package.json
```

---

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/jenasugyani30-del/hbplus-auth.git
cd hbplus-auth
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create a Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → name it → Create
3. Go to **Authentication** → Sign-in method → Enable **Google**
4. Go to **Firestore Database** → Create database → Test mode
5. Go to **Project Settings** → Your apps → **Web** → Register app → copy config

### 4. Add Firebase config

Open `src/config/firebase.js` and fill in your values:

```js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
};
```

### 5. Add Google OAuth Client ID

Open `src/components/GoogleSignInButton.js` and fill in:

```js
const WEB_CLIENT_ID = 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com';
```

Get this from:
```
Firebase Console → Authentication → Sign-in method → Google → Web SDK configuration → Web client ID
```

### 6. Run the app

```bash
# Web (browser)
npx expo start --web

# Android emulator
npx expo start --android

# iOS simulator (macOS only)
npx expo start --ios
```

---

## Authentication Flow

```
User clicks "Continue with Google"
        │
        ▼
Google OAuth popup opens (web) / expo-auth-session (mobile)
        │
        ▼
User selects Google account
        │
        ▼
Firebase verifies the Google token
        │
        ▼
App checks email domain
        │
        ├── email ends with @hbplus.fit ?
        │
   YES  │                        NO
        │                         │
        ▼                         ▼
Save user to Firestore     Sign out from Firebase
Assign role (admin/user)   Show error message:
Navigate to Dashboard      "Access restricted. Please
                           login using your official
                           domain email (@hbplus.fit)."
```

---

## How Domain Restriction Works

The domain check is defined in `src/config/domain.js`:

```js
export const ALLOWED_DOMAIN = '@hbplus.fit';

export const isAllowedDomain = (email = '') =>
  email.toLowerCase().endsWith(ALLOWED_DOMAIN.toLowerCase());
```

The check runs in **two places** inside `src/context/AuthContext.js`:

### 1. On every sign-in attempt
```js
const email = result.user.email;

if (!isAllowedDomain(email)) {
  await signOut(auth);   // revoke Firebase session immediately
  setUser(null);
  setError('Access restricted. Please login using your official domain email.');
  return false;
}
```

### 2. On every session restore (page refresh)
```js
onAuthStateChanged(auth, async (firebaseUser) => {
  if (firebaseUser) {
    if (!isAllowedDomain(firebaseUser.email)) {
      await signOut(auth);  // kill any saved session that bypasses domain
      return;
    }
    setUser(firebaseUser);
  }
});
```

This means:
- `example@hbplus.fit` → ✅ Allowed → Dashboard
- `example@gmail.com` → ❌ Blocked → Error message
- No one can access the Dashboard by directly visiting the URL without a valid session

---

## Role-Based Access

Roles are stored in Firestore under `users/{uid}.role`:

| Role | Access |
|---|---|
| `user` | Default role for all new logins |
| `admin` | Sees extra Admin Panel on Dashboard |

To promote a user to admin, update their Firestore document:
```
Firestore → users → {uid} → role: "admin"
```

---

## Protected Routes

`AppNavigator.js` only renders the Dashboard if a valid user session exists:

```js
{user ? (
  <Stack.Screen name="Dashboard" component={DashboardScreen} />
) : (
  <Stack.Screen name="Login" component={LoginScreen} />
)}
```

There is no way to navigate to the Dashboard without a valid, domain-verified Firebase session.

---

## Deployment

The app is deployed on **Vercel** at:
```
https://hbplus-auth-pi.vercel.app
```

To deploy your own:
1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com) → Import GitHub repo
3. Click Deploy
4. Add your Vercel domain to Firebase:
   ```
   Firebase Console → Authentication → Settings → Authorized domains → Add domain
   ```

---

## Security Notes

- Firebase ID tokens are managed by the Firebase SDK (auto-refreshed, stored securely)
- Domain check runs on both sign-in AND session restore — no bypass possible
- No sensitive credentials are hardcoded (use environment variables in production)
- Protected routes prevent direct URL access without login

---

## Screenshots

| Login Page | Dashboard Page |
|---|---|
| Google Sign-In button | User profile with role badge |
| Domain restriction error | Account details panel |
| Loading state | Sign out button |

---

## License

MIT © 2026 HBPlus
