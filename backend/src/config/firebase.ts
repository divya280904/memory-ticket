import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import path from "path";

const serviceAccountPath = path.join(
  process.cwd(),
  "firebase-service-account.json",
);

const firebaseApp =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        credential: cert(serviceAccountPath),
      });

export const db = getFirestore(firebaseApp);
export const adminAuth = getAuth(firebaseApp);