// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyA_7peUf-v8qDaXpXE23AX09J3dNkVXGIE",
  authDomain: "jeremiaxaviersoftwares.firebaseapp.com",
  projectId: "jeremiaxaviersoftwares",
  storageBucket: "jeremiaxaviersoftwares.firebasestorage.app",
  messagingSenderId: "72710736006",
  appId: "1:72710736006:web:3869ff18484e2d8f56e907",
  measurementId: "G-XKGXKBJ82J"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app); 