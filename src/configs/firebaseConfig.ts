
import {initializeAuth, getReactNativePersistence } from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import { getDatabase } from "firebase/database";
import { getStorage } from 'firebase/storage';  

const firebaseConfig = {
  apiKey: "AIzaSyDHBDdb0_50rV6aVKP2bPwZDn5FXaM3KRM",
  authDomain: "mensajeria-app-8b9de.firebaseapp.com",
  projectId: "mensajeria-app-8b9de",
  storageBucket: "mensajeria-app-8b9de.firebasestorage.app",
  messagingSenderId: "125379929444",
  appId: "1:125379929444:web:6eb873da7dfe511652c671",
  databaseURL: "https://mensajeria-app-8b9de-default-rtdb.firebaseio.com/"
};

// Initialize Firebase
const firebase = initializeApp(firebaseConfig);
//export const auth = getAuth(firebase);
export const auth = initializeAuth(firebase, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

//conexión a la base de datos en tiempo real
export const dbRealtime = getDatabase(firebase);

//conexión a Firebase Storage
export const storage = getStorage(firebase);