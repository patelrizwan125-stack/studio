
import { initializeApp, getApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  "projectId": "tally-counter-utx8n",
  "appId": "1:35401017174:web:c41bb2fbe74d68fe7618f7",
  "storageBucket": "tally-counter-utx8n.firebasestorage.app",
  "apiKey": "AIzaSyBtm-fW2zmZrt0RTMCWj_5bJTzNfCMh1WY",
  "authDomain": "tally-counter-utx8n.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "35401017174"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { db };
