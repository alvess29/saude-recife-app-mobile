import { Platform } from "react-native";

// Em produção (APK ou Expo Go apontando para a API publicada), defina EXPO_PUBLIC_API_URL,
// por exemplo https://saude-recife-backend.onrender.com/api. Sem ela, usa o backend local:
// "localhost" no navegador e 10.0.2.2 no emulador Android.
const HOST_DESENVOLVIMENTO = Platform.OS === "web" ? "localhost" : "10.0.2.2";

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || `http://${HOST_DESENVOLVIMENTO}:3000/api`;
