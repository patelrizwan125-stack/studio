
// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBv4gEnAGuOqQKCF1s03fBdK8mDISuT528",
  authDomain: "mission-51-lakhs-durud-sharif.firebaseapp.com",
  projectId: "mission-51-lakhs-durud-sharif",
  storageBucket: "mission-51-lakhs-durud-sharif.firebasestorage.app",
  messagingSenderId: "390678405196",
  appId: "1:390678405196:web:32b5ea9663a3006b7414e9",
  measurementId: "G-LJZ4DKL2S9"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);


// Initialize Analytics if running in a browser environment
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      getAnalytics(app);
    }
  });
}

export { db, app, auth };
