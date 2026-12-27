/**
 * All Kerala Dish Trackers Trade Union (AKDTU) — Firebase Web Configuration
 *
 * Connected to the existing AKDTU Firebase project and named Firestore database
 * so live data syncs 1:1 with the AKDTU Android app.
 */

export const FIRESTORE_DATABASE_ID =
  "ai-studio-android-akdtu-9ee22232-2249-4fe9-b850-52a3a442ad9b";

export const BOOTSTRAPPED_ADMIN_EMAIL = "melvinvarghesekolayad@gmail.com";

export const firebaseConfig = {
  apiKey: "AIzaSyC0FU3ijzcbz2qoKbonGiUYwgDnzUG_zJk",
  authDomain: "gen-lang-client-0420429274.firebaseapp.com",
  projectId: "gen-lang-client-0420429274",
  storageBucket: "gen-lang-client-0420429274.firebasestorage.app",
  messagingSenderId: "987235531166",
  appId: "1:987235531166:web:fa6f436256569ec63afe8f",
};

/**
 * Returns true once valid Firebase Web App keys have been configured above.
 */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.startsWith("YOUR_") &&
    firebaseConfig.appId &&
    !firebaseConfig.appId.startsWith("YOUR_") &&
    firebaseConfig.messagingSenderId &&
    !firebaseConfig.messagingSenderId.startsWith("YOUR_")
);
