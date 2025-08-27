// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  projectId: "tally-counter-utx8n",
  appId: "1:35401017174:web:c41bb2fbe74d68fe7618f7",
  storageBucket: "tally-counter-utx8n.firebasestorage.app",
  apiKey: "AIzaSyBtm-fW2zmZrt0RTMCWj_5bJTzNfCMh1WY",
  authDomain: "tally-counter-utx8n.firebaseapp.com",
  messagingSenderId: "35401017174",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };
