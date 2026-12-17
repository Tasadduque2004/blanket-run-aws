import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyB_BSpATItoC8SLfmhMXj-xMMWp6mgyIA0",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "blanket-run-aws.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "blanket-run-aws",
  storageBucket: "blanket-run-aws.firebasestorage.app",
  messagingSenderId: "671305030782",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:671305030782:web:1a37549d16a53d617fcc2f"
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
};
