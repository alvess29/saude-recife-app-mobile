import { initializeApp } from "firebase/app";
import { Platform } from "react-native";
import { getAuth, initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Mesmo projeto Firebase usado no frontend web do Saúde Recife.
const firebaseConfig = {
  apiKey: "AIzaSyCyRYtHwlG5nmM59fXn8itaFabk6QcQ5aQ",
  authDomain: "saude-recife-46ee8.firebaseapp.com",
  projectId: "saude-recife-46ee8",
  storageBucket: "saude-recife-46ee8.firebasestorage.app",
  messagingSenderId: "708528148608",
  appId: "1:708528148608:web:407130c0ea0ef2d0c11665",
};

export const firebaseApp = initializeApp(firebaseConfig);

export const auth =
  Platform.OS === "web"
    ? getAuth(firebaseApp)
    : initializeAuth(firebaseApp, { persistence: getReactNativePersistence(AsyncStorage) });
