import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAilbYzutws5TPt5FbnXx0wYW4SwcknvbQ",
  authDomain: "basechan-crm.firebaseapp.com",
  projectId: "basechan-crm",
  storageBucket: "basechan-crm.firebasestorage.app",
  messagingSenderId: "593967590237",
  appId: "1:593967590237:web:4ae55312a72766fb7b96b4",
  measurementId: "G-SZV19H1M13"
};

// Initialize Firebase
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
