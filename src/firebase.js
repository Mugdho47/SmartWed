// Firebase initialization for SmartWed
// Uses your project: knot-85995

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyAAsRJ0zxFFeopnqpPDFTP_7j56IeRpoYo",
  authDomain: "knot-85995.firebaseapp.com",
  projectId: "knot-85995",
  storageBucket: "knot-85995.firebasestorage.app",
  messagingSenderId: "859277329657",
  appId: "1:859277329657:web:22a271d36eaf6c3534ce28",
  measurementId: "G-ZZRNSE2NQF",
};

const app = initializeApp(firebaseConfig);

// Firestore — the database the whole app reads from and writes to
export const db = getFirestore(app);

// Analytics — only in real browsers over http(s); safely skipped elsewhere
isSupported()
  .then((ok) => ok && getAnalytics(app))
  .catch(() => {});

export default app;
