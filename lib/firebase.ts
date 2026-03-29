import { UserProgress } from "@/types/progress";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
};

export interface FirebaseAuthUser {
  uid: string;
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
}

let appPromise: Promise<unknown | null> | null = null;

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId &&
      firebaseConfig.messagingSenderId,
  );
}

async function getFirebaseApp(): Promise<unknown | null> {
  if (!isFirebaseConfigured()) {
    return null;
  }

  if (appPromise) {
    return appPromise;
  }

  appPromise = (async () => {
    const { initializeApp, getApps, getApp } = await import("firebase/app");
    return getApps().length ? getApp() : initializeApp(firebaseConfig);
  })();

  return appPromise;
}

function mapFirebaseUser(user: FirebaseAuthUser): FirebaseAuthUser {
  return {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    photoURL: user.photoURL,
  };
}

export async function listenForAuthChanges(
  onChange: (user: FirebaseAuthUser | null) => void,
): Promise<(() => void) | null> {
  const app = await getFirebaseApp();
  if (!app) {
    return null;
  }

  const { getAuth, onAuthStateChanged } = await import("firebase/auth");
  const auth = getAuth(app as never);

  return onAuthStateChanged(auth, (user) => {
    onChange(user ? mapFirebaseUser(user as FirebaseAuthUser) : null);
  });
}

export async function signInWithGooglePopup(): Promise<FirebaseAuthUser | null> {
  const app = await getFirebaseApp();
  if (!app) {
    return null;
  }

  const { getAuth, GoogleAuthProvider, signInWithPopup } = await import("firebase/auth");
  const auth = getAuth(app as never);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  const result = await signInWithPopup(auth, provider);
  return mapFirebaseUser(result.user as FirebaseAuthUser);
}

export async function signOutCurrentUser(): Promise<void> {
  const app = await getFirebaseApp();
  if (!app) {
    return;
  }

  const { getAuth, signOut } = await import("firebase/auth");
  const auth = getAuth(app as never);
  await signOut(auth);
}

export async function fetchRemoteProgress(userId: string): Promise<UserProgress | null> {
  const app = await getFirebaseApp();
  if (!app) {
    return null;
  }

  const { getFirestore, doc, getDoc } = await import("firebase/firestore");
  const db = getFirestore(app as never);
  const ref = doc(db, "userProgress", userId);
  const snapshot = await getDoc(ref);

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data() as UserProgress;
}

export async function saveRemoteProgress(userId: string, progress: UserProgress): Promise<void> {
  const app = await getFirebaseApp();
  if (!app) {
    return;
  }

  const { getFirestore, doc, setDoc } = await import("firebase/firestore");
  const db = getFirestore(app as never);
  const ref = doc(db, "userProgress", userId);
  await setDoc(ref, { ...progress, userId }, { merge: true });
}
