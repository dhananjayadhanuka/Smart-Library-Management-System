import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

export const firebaseConfig = {
  projectId: "library-management-syste-3ac8c",
  appId: "1:137389862153:web:7eaac1cf6baaa2517f37d8",
  apiKey: "AIzaSyDyGLuzsUyW1U1r_m-rvOjR-V5OqoAF19A",
  authDomain: "library-management-syste-3ac8c.firebaseapp.com",
  storageBucket: "library-management-syste-3ac8c.firebasestorage.app",
  messagingSenderId: "137389862153",
  measurementId: ""
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app, "ai-studio-4e266da2-3111-458c-a83f-52977971fc47");
export const storage = getStorage(app);
