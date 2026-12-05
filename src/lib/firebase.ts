import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, setPersistence, browserLocalPersistence, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyBNKCkaD41rWG360TmwgUjeE9q6H6YsDOE',
  authDomain: 'class-information-system.firebaseapp.com',
  projectId: 'class-information-system',
  storageBucket: 'class-information-system.firebasestorage.app',
  messagingSenderId: '855144206355',
  appId: '1:855144206355:web:99308114f27fe746c06fe6',
};

/** Email tunggal pemilik konten — satu-satunya yang boleh menulis. */
export const OWNER_EMAIL = 'nezus.official.01@gmail.com';

const app = initializeApp(firebaseConfig);

export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

setPersistence(auth, browserLocalPersistence).catch(() => {});
