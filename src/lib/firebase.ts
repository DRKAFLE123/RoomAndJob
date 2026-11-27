import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyPlaceholderDummyApiKeyForBuild12345',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'roomandjob.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'roomandjob',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'roomandjob.appspot.com',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '1234567890',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:1234567890:web:abcdef123456',
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

function getFirebaseApp(): FirebaseApp {
  if (app) return app;
  if (getApps().length > 0) {
    app = getApp();
  } else {
    try {
      app = initializeApp(firebaseConfig);
    } catch (e) {
      console.warn('[Firebase] Initialization warning:', e);
      app = getApps()[0] || null;
    }
  }
  return app!;
}

function getFirebaseAuth(): Auth {
  if (auth) return auth;
  try {
    const initializedApp = getFirebaseApp();
    if (initializedApp) {
      auth = getAuth(initializedApp);
    }
  } catch (e) {
    console.warn('[Firebase] Auth initialization warning:', e);
  }
  return auth!;
}

// Initialize on client side or safely on server
if (typeof window !== 'undefined') {
  try {
    app = getFirebaseApp();
    auth = getFirebaseAuth();
  } catch (e) {
    console.warn('[Firebase Client Init Error]:', e);
  }
} else {
  // During static build / SSR, only initialize if a valid key is provided
  if (process.env.NEXT_PUBLIC_FIREBASE_API_KEY && process.env.NEXT_PUBLIC_FIREBASE_API_KEY !== 'undefined') {
    try {
      app = getFirebaseApp();
      auth = getFirebaseAuth();
    } catch (e) {
      console.warn('[Firebase SSR Init Error]:', e);
    }
  }
}

export { app, auth, googleProvider, getFirebaseAuth };
