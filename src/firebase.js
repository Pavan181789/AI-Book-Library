// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCozhdpz0aSJcDDfV8a1tWDu6xisGJy3s4",
  authDomain: "book-library-8291f.firebaseapp.com",
  projectId: "book-library-8291f",
  storageBucket: "book-library-8291f.firebasestorage.app",
  messagingSenderId: "1036856701236",
  appId: "1:1036856701236:web:094045e1bc7add56c1f561",
  measurementId: "G-DKMX5EV7MV"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
// Ensure auth state persists with local storage to avoid sessionStorage limitations
setPersistence(auth, browserLocalPersistence).catch(() => {
  // Non-fatal: if persistence cannot be set (e.g., environment limitations), continue with default
});
export const db = getFirestore(app);
export const analytics = getAnalytics(app);
export default app;