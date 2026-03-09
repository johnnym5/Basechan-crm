import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCaWFF4mzsHQ8xiNj5jddVhtH-tw6MrB_M",
  authDomain: "bsihub.firebaseapp.com",
  projectId: "bsihub",
  storageBucket: "bsihub.firebasestorage.app",
  messagingSenderId: "101770616673",
  appId: "1:101770616673:web:581ea859b4d307bac1af20",
  measurementId: "G-B0YY7VNSRZ"
};

// Initialize Firebase
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
