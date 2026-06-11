/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged,
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  onSnapshot,
  query,
  limit,
  orderBy,
  runTransaction
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { Product, User, Interaction, INITIAL_PRODUCTS, INITIAL_USERS, INITIAL_INTERACTIONS } from './recommender';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId); // Database binding
export const auth = getAuth();

// --- MANDATORY DIAGNOSTIC ERR RECORDING INSTRUCTIONS ---
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('[Firestore Error Diagnostic]:', JSON.stringify(errInfo, null, 2));
  throw new Error(JSON.stringify(errInfo));
}

// --- SECURE USER SEED INITIALIZATION PIPELINE ---
/**
 * Automatically set up user profiles and products on first start if they are empty.
 */
export async function initializeDatabaseSeeds() {
  const productsCol = collection(db, 'products');
  let productsSnap;
  try {
    productsSnap = await getDocs(productsCol);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
    return;
  }

  // 1. Seed Products if empty
  if (productsSnap.empty) {
    console.log('[Seeds] Empty products collection detected. Feeding baseline catalogue to live Firestore...');
    for (const p of INITIAL_PRODUCTS) {
      try {
        await setDoc(doc(db, 'products', p.id), p);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `products/${p.id}`);
      }
    }
  }

  // 2. Seed Baseline Users if empty
  const usersCol = collection(db, 'users');
  let usersSnap;
  try {
    usersSnap = await getDocs(usersCol);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
    return;
  }

  if (usersSnap.empty) {
    console.log('[Seeds] Empty users collection detected. Syncing peer demographic profiles...');
    for (const u of INITIAL_USERS) {
      try {
        await setDoc(doc(db, 'users', u.id), u);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${u.id}`);
      }
    }
  }

  // 3. Seed Baseline Interactions if empty
  const interactionsCol = collection(db, 'interactions');
  let interactionsSnap;
  try {
    interactionsSnap = await getDocs(interactionsCol);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'interactions');
    return;
  }

  if (interactionsSnap.empty) {
    console.log('[Seeds] Empty interactions graph detected. Hydrating original multi-user training maps...');
    for (const i of INITIAL_INTERACTIONS) {
      const uniqueId = `${i.userId}_${i.productId}_${i.type}`;
      try {
        await setDoc(doc(db, 'interactions', uniqueId), {
          id: uniqueId,
          userId: i.userId,
          productId: i.productId,
          type: i.type,
          rating: i.rating || null,
          timestamp: i.timestamp
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `interactions/${uniqueId}`);
      }
    }
  }
}

/**
 * Handle Auth Sign-in with custom session configuration
 */
export async function authenticateSandboxSession(onUserLoaded: (user: FirebaseUser) => void) {
  onAuthStateChanged(auth, async (fbUser) => {
    if (fbUser) {
      onUserLoaded(fbUser);
      // Try to register/verify the user document inside our custom users space
      const userDocRef = doc(db, 'users', fbUser.uid);
      try {
        const userDoc = await getDoc(userDocRef);
        if (!userDoc.exists()) {
          // Setup a default personal profile for this authenticated session, choosing an avatar
          await setDoc(userDocRef, {
            id: fbUser.uid,
            name: `You (Sandbox Auth)`,
            role: "Developer Dashboard Guest",
            avatar: "🧬",
            preferredCategories: ["Electronics", "Office"]
          });
        }
      } catch (err) {
        // Safe degrade: user registration fails due to security rules context (expected if unauthenticated)
        console.warn('Auth user sync failed (safely continuing with local state fallback):', err);
      }
    } else {
      try {
        // Authenticate silently
        await signInAnonymously(auth);
      } catch (err) {
        console.error('Silent anonymous authentication failed:', err);
      }
    }
  });
}
