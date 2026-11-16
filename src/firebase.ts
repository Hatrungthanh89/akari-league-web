import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const getEnv = (key: string) => {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
    return import.meta.env[key];
  }
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key];
  }
  return '';
};

// Replace with your Firebase config from the Firebase Console
const firebaseConfig = {
  apiKey: getEnv("VITE_FIREBASE_API_KEY") || "YOUR_API_KEY",
  authDomain: getEnv("VITE_FIREBASE_AUTH_DOMAIN") || "YOUR_AUTH_DOMAIN",
  projectId: getEnv("VITE_FIREBASE_PROJECT_ID") || "YOUR_PROJECT_ID",
  storageBucket: getEnv("VITE_FIREBASE_STORAGE_BUCKET") || "YOUR_STORAGE_BUCKET",
  messagingSenderId: getEnv("VITE_FIREBASE_MESSAGING_SENDER_ID") || "YOUR_MESSAGING_SENDER_ID",
  appId: getEnv("VITE_FIREBASE_APP_ID") || "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
