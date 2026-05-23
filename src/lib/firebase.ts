/**
 * lib/firebase.ts
 *
 * Firebase Realtime Database connection.
 *
 * SETUP STEPS:
 * 1. firebase.google.com → project create చేయండి
 * 2. Realtime Database → enable చేయండి
 * 3. Project settings → config copy చేయండి
 * 4. .env.local లో ఈ values paste చేయండి:
 *
 *    NEXT_PUBLIC_FIREBASE_API_KEY=...
 *    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
 *    NEXT_PUBLIC_FIREBASE_DATABASE_URL=...
 *    NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
 *    NEXT_PUBLIC_FIREBASE_APP_ID=...
 */

import { initializeApp, getApps, getApp } from "firebase/app";
import { getDatabase }                     from "firebase/database";

const firebaseConfig = {
  apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL:       process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId:             process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Next.js hot-reload లో duplicate init avoid చేయడానికి
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getDatabase(app);