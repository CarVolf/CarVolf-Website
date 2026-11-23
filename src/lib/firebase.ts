import { getApp, getApps, initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore/lite";

/*
 * Firebase web app "CarVolf-Website" in project carvolf-garage. These values identify the
 * project and are public by design; what visitors may do is decided by firestore.rules.
 */
const firebaseConfig = {
  apiKey: "AIzaSyDDCvqjr22PrcnUcmMDZJhTnCGgGdFFkyQ",
  authDomain: "carvolf-garage.firebaseapp.com",
  projectId: "carvolf-garage",
  storageBucket: "carvolf-garage.firebasestorage.app",
  messagingSenderId: "597883923856",
  appId: "1:597883923856:web:a31bc38caa8323bde69715",
};

/** The website's own Firestore database, separate from anything else in the project. */
export const ENQUIRIES_DATABASE = "website";

export function enquiriesDb() {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  // Firestore Lite: one-shot writes over REST, no realtime listener code in the bundle.
  return getFirestore(app, ENQUIRIES_DATABASE);
}
