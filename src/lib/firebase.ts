import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string
};

const app = initializeApp(config);
export const auth = getAuth(app);
// Cache só em memória, de propósito: um "Acordei!" feito sem internet não pode ficar na fila e entrar depois com a hora do servidor.
export const db = getFirestore(app);

// Com VITE_EMULATOR=1 o app fala com os emuladores locais (demonstração e testes), nunca com o Firebase de verdade.
if (import.meta.env.VITE_EMULATOR) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}
