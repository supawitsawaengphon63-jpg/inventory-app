// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCPuz9hIFBaTZRg0s9GLawCnfjDj8Wf5G0",
  authDomain: "inventory-sup.firebaseapp.com",
  databaseURL: "https://inventory-sup-default-rtdb.firebaseio.com/",
  projectId: "inventory-sup",
  storageBucket: "inventory-sup.appspot.com",
  messagingSenderId: "117986780553",
  appId: "1:117986780553:web:ea6b1f90038ec636bb6d58",
  measurementId: "G-3Z9133ZYWZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Auth and Database เพื่อใช้ใน Component
export const auth = getAuth(app);
export const db = getDatabase(app);
