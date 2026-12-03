import { getApp, getApps, initializeApp } from "firebase/app";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore/lite";

/*
 * Firebase web app "CarVolf-Website" in project carvolf-garage. These values identify the
 * project and are public by design; what visitors may do is decided by firestore.rules.
 */
export const firebaseConfig = {
  apiKey: "AIzaSyDDCvqjr22PrcnUcmMDZJhTnCGgGdFFkyQ",
  authDomain: "carvolf-garage.firebaseapp.com",
  projectId: "carvolf-garage",
  storageBucket: "carvolf-garage.firebasestorage.app",
  messagingSenderId: "597883923856",
  appId: "1:597883923856:web:a31bc38caa8323bde69715",
};

/** The website's own Firestore database, separate from anything else in the project. */
export const WEBSITE_DATABASE = "website";

/**
 * Local testing only: `NEXT_PUBLIC_FIREBASE_EMULATORS=1` points the site at the Firebase emulators
 * (Firestore 8080, Auth 9099, as in firebase.json) instead of the live project. Never set it in
 * .env.production. Each module reads the variable itself (not an imported constant), so production
 * builds drop the emulator code.
 */
export const FIRESTORE_EMULATOR = { host: "127.0.0.1", port: 8080 };
export const AUTH_EMULATOR_URL = "http://127.0.0.1:9099";

export function firebaseApp() {
  return getApps().length ? getApp() : initializeApp(firebaseConfig);
}

let db: Firestore | undefined;
export function websiteDb() {
  if (db) return db;
  // Firestore Lite: one-shot reads and writes over REST, no realtime listener code in the bundle.
  db = getFirestore(firebaseApp(), WEBSITE_DATABASE);
  if (process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === "1") connectFirestoreEmulator(db, FIRESTORE_EMULATOR.host, FIRESTORE_EMULATOR.port);
  return db;
}

/** Kept for the enquiry form. */
export const enquiriesDb = websiteDb;
