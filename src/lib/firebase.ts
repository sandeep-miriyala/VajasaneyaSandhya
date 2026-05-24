import { initializeApp, getApps, getApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey:            "AIzaSyDQaLf_edTJUDZ2Ho0OhfkVW0fvE5bRT4E",
  authDomain:        "vajasaneyasandhya.firebaseapp.com",
  databaseURL:       "https://vajasaneyasandhya-default-rtdb.firebaseio.com",
  projectId:         "vajasaneyasandhya",
  storageBucket:     "vajasaneyasandhya.firebasestorage.app",
  messagingSenderId: "538462364579",
  appId:             "1:538462364579:web:3490ac70171c77aea0f016",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getDatabase(app);