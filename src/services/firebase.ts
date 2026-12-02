import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { Business, Category, Lead, Product, Review, UserAccount } from '../types';

export const FIREBASE_CONFIG = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAreasrZKV0_sYHJAU18WEjoKWAPZ7A3Cc',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'enteshop-633d2.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'enteshop-633d2',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'enteshop-633d2.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '276516934666',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:276516934666:web:faaed8e1ed31ffb7087bf3',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-VL4X9ZDJ6E',
};

function getFirebaseAuth() {
  const app = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG);
  return getAuth(app);
}

const AUTH_SIGNUP_URL = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_CONFIG.apiKey}`;
const AUTH_SIGNIN_URL = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_CONFIG.apiKey}`;
const AUTH_UPDATE_URL = `https://identitytoolkit.googleapis.com/v1/accounts:update?key=${FIREBASE_CONFIG.apiKey}`;
const AUTH_OOB_URL = `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${FIREBASE_CONFIG.apiKey}`;
const AUTH_REFRESH_URL = `https://securetoken.googleapis.com/v1/token?key=${FIREBASE_CONFIG.apiKey}`;
const FIRESTORE_BASE_URL = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents`;

export interface FirebaseSession {
  idToken: string;
  refreshToken: string;
  uid: string;
  email: string;
  displayName?: string;
}

export function getStoredFirebaseSession(): FirebaseSession | null {
  try {
    const raw = localStorage.getItem('hb_firebase_session');
    return raw ? (JSON.parse(raw) as FirebaseSession) : null;
  } catch {
    return null;
  }
}

async function refreshStoredFirebaseToken(): Promise<string | null> {
  const session = getStoredFirebaseSession();
  if (!session?.refreshToken) return null;

  try {
    const res = await fetch(AUTH_REFRESH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(session.refreshToken)}`,
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.id_token) return null;

    const updated: FirebaseSession = {
      ...session,
      idToken: data.id_token,
      refreshToken: data.refresh_token || session.refreshToken,
    };
    try {
      localStorage.setItem('hb_firebase_session', JSON.stringify(updated));
    } catch {}
    return updated.idToken;
  } catch {
    return null;
  }
}

async function firestoreFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const session = getStoredFirebaseSession();
  const baseHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) || {}),
  };

  const headersWithAuth = session?.idToken
    ? { ...baseHeaders, Authorization: `Bearer ${session.idToken}` }
    : baseHeaders;

  let res = await fetch(url, { ...init, headers: headersWithAuth });

  if (res.status === 401 && session?.idToken) {
    const refreshed = await refreshStoredFirebaseToken();
    const retryHeaders = refreshed
      ? { ...baseHeaders, Authorization: `Bearer ${refreshed}` }
      : baseHeaders;
    res = await fetch(url, { ...init, headers: retryHeaders });
  }

  return res;
}

// ========================================================
// FIRESTORE VALUE SERIALIZERS
// ========================================================
type FirestoreValue = Record<string, unknown>;

function toFirestoreValue(val: unknown): FirestoreValue | undefined {
  if (val === undefined) return undefined;
  if (val === null) return { nullValue: null };
  if (typeof val === 'string') return { stringValue: val };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) return { doubleValue: 0 };
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (Array.isArray(val)) {
    const values = val
      .map((item) => toFirestoreValue(item))
      .filter((v): v is FirestoreValue => v !== undefined);
    return { arrayValue: { values } };
  }
  if (typeof val === 'object') {
    const fields = toFirestoreFields(val as Record<string, unknown>);
    return { mapValue: { fields } };
  }
  return undefined;
}

export function toFirestoreFields(obj: Record<string, unknown>): Record<string, FirestoreValue> {
  const fields: Record<string, FirestoreValue> = {};
  for (const [key, value] of Object.entries(obj)) {
    const converted = toFirestoreValue(value);
    if (converted !== undefined) {
      fields[key] = converted;
    }
  }
  return fields;
}

function fromFirestoreValue(fv: Record<string, any> | undefined): unknown {
  if (!fv) return undefined;
  if ('stringValue' in fv) return fv.stringValue;
  if ('booleanValue' in fv) return fv.booleanValue;
  if ('integerValue' in fv) return Number(fv.integerValue);
  if ('doubleValue' in fv) return Number(fv.doubleValue);
  if ('nullValue' in fv) return null;
  if ('timestampValue' in fv) return fv.timestampValue;
  if ('arrayValue' in fv) {
    const values = fv.arrayValue?.values || [];
    return values.map((v: Record<string, any>) => fromFirestoreValue(v));
  }
  if ('mapValue' in fv) {
    const fields = fv.mapValue?.fields || {};
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = fromFirestoreValue(v as Record<string, any>);
    }
    return out;
  }
  return undefined;
}

function fromFirestoreDocument<T>(doc: { name?: string; fields?: Record<string, any> }): T | null {
  if (!doc?.fields) return null;
  const obj: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(doc.fields)) {
    obj[key] = fromFirestoreValue(val);
  }
  if (!obj.id && doc.name) {
    const segments = doc.name.split('/');
    obj.id = segments[segments.length - 1];
  }
  return obj as T;
}

// ========================================================
// GENERIC CLOUD FIRESTORE CRUD HELPERS
// ========================================================
export async function fetchFirestoreCollection<T>(collectionName: string): Promise<T[] | null> {
  try {
    const items: T[] = [];
    let pageToken: string | undefined;

    do {
      const qs = new URLSearchParams({ pageSize: '300' });
      if (pageToken) qs.set('pageToken', pageToken);
      const url = `${FIRESTORE_BASE_URL}/${collectionName}?${qs.toString()}`;
      const res = await firestoreFetch(url);
      if (!res.ok) {
        console.warn(`Firestore fetch failed for ${collectionName}:`, res.status);
        return null;
      }
      const json = await res.json();
      const docs = Array.isArray(json.documents) ? json.documents : [];
      for (const doc of docs) {
        const parsed = fromFirestoreDocument<T>(doc);
        if (parsed) items.push(parsed);
      }
      pageToken = json.nextPageToken;
    } while (pageToken);

    return items;
  } catch (err) {
    console.warn(`Firestore fetch exception (${collectionName}):`, err);
    return null;
  }
}

export async function fetchFirestoreDoc<T>(collectionName: string, docId: string): Promise<T | null> {
  try {
    const url = `${FIRESTORE_BASE_URL}/${collectionName}/${encodeURIComponent(docId)}`;
    const res = await firestoreFetch(url);
    if (!res.ok) return null;
    const json = await res.json();
    return fromFirestoreDocument<T>(json);
  } catch {
    return null;
  }
}

export async function saveFirestoreDoc(
  collectionName: string,
  docId: string,
  data: Record<string, unknown>
): Promise<boolean> {
  try {
    const url = `${FIRESTORE_BASE_URL}/${collectionName}/${encodeURIComponent(docId)}`;
    const res = await firestoreFetch(url, {
      method: 'PATCH',
      body: JSON.stringify({ fields: toFirestoreFields(data) }),
    });
    if (!res.ok) {
      console.warn(`Firestore save failed (${collectionName}/${docId}):`, res.status);
      return false;
    }
    return true;
  } catch (err) {
    console.warn(`Firestore save exception (${collectionName}/${docId}):`, err);
    return false;
  }
}

export async function deleteFirestoreDoc(collectionName: string, docId: string): Promise<boolean> {
  try {
    const url = `${FIRESTORE_BASE_URL}/${collectionName}/${encodeURIComponent(docId)}`;
    const res = await firestoreFetch(url, { method: 'DELETE' });
    return res.ok || res.status === 404;
  } catch (err) {
    console.warn(`Firestore delete exception (${collectionName}/${docId}):`, err);
    return false;
  }
}

// ========================================================
// ENTITY-SPECIFIC FIRESTORE SYNC HELPERS
// ========================================================
export const saveFirestoreBusiness = (b: Business) =>
  saveFirestoreDoc('businesses', b.id, b as unknown as Record<string, unknown>);

export const deleteFirestoreBusiness = (id: string) => deleteFirestoreDoc('businesses', id);

export const saveFirestoreProduct = (p: Product) =>
  saveFirestoreDoc('products', p.id, p as unknown as Record<string, unknown>);

export const deleteFirestoreProduct = (id: string) => deleteFirestoreDoc('products', id);

export const saveFirestoreLead = (l: Lead) =>
  saveFirestoreDoc('leads', l.id, l as unknown as Record<string, unknown>);

export const deleteFirestoreLead = (id: string) => deleteFirestoreDoc('leads', id);

export const saveFirestoreReview = (r: Review) =>
  saveFirestoreDoc('reviews', r.id, r as unknown as Record<string, unknown>);

export const saveFirestoreCategory = (c: Category) =>
  saveFirestoreDoc('categories', c.id, c as unknown as Record<string, unknown>);

export const saveFirestoreUser = (u: UserAccount) =>
  saveFirestoreDoc('users', u.id, u as unknown as Record<string, unknown>);

export const deleteFirestoreUser = (id: string) => deleteFirestoreDoc('users', id);

export async function saveUserSavedPreferences(
  userId: string,
  savedBusinessIds: string[],
  savedProductIds: string[]
): Promise<boolean> {
  if (!userId) return false;
  return saveFirestoreDoc('userPreferences', userId, {
    id: userId,
    savedBusinessIds,
    savedProductIds,
    updatedAt: new Date().toISOString(),
  });
}

export async function fetchUserSavedPreferences(
  userId: string
): Promise<{ savedBusinessIds: string[]; savedProductIds: string[] } | null> {
  if (!userId) return null;
  return fetchFirestoreDoc<{ savedBusinessIds: string[]; savedProductIds: string[] }>(
    'userPreferences',
    userId
  );
}

/**
 * Seeds initial platform collections into Cloud Firestore once when a fresh database is connected.
 */
export async function seedFirestoreCollections(seed: {
  businesses: Business[];
  products: Product[];
  reviews: Review[];
  leads: Lead[];
  categories: Category[];
  users: UserAccount[];
}): Promise<boolean> {
  try {
    const writes: Promise<boolean>[] = [
      ...seed.categories.map((c) => saveFirestoreCategory(c)),
      ...seed.businesses.map((b) => saveFirestoreBusiness(b)),
      ...seed.products.map((p) => saveFirestoreProduct(p)),
      ...seed.reviews.map((r) => saveFirestoreReview(r)),
      ...seed.leads.map((l) => saveFirestoreLead(l)),
      ...seed.users.map((u) => saveFirestoreUser(u)),
    ];
    await Promise.all(writes);
    await saveFirestoreDoc('platform', 'meta', {
      seeded: true,
      seededAt: new Date().toISOString(),
    });
    return true;
  } catch (err) {
    console.warn('Firestore initial seed notice:', err);
    return false;
  }
}

// ========================================================
// FIREBASE AUTHENTICATION HELPERS
// ========================================================

/**
 * Automatically registers user in Firebase Authentication
 * and saves user profile to Cloud Firestore.
 */
export async function registerFirebaseCustomer(params: {
  name: string;
  email: string;
  phone: string;
  password?: string;
  locality?: string;
}): Promise<{ success: boolean; user?: Partial<UserAccount>; session?: FirebaseSession; error?: string }> {
  try {
    const rawEmail = (params.email || '').trim().toLowerCase();
    const cleanEmail = rawEmail.includes('@') && rawEmail.includes('.')
      ? rawEmail
      : `${(params.name || 'user').toLowerCase().replace(/[^a-z0-9]/g, '') || 'customer'}@enteshop.in`;
    const securePassword = params.password && params.password.length >= 6 ? params.password : 'Customer@123';

    // 1. Automatic Account Creation via Firebase Auth API
    const authRes = await fetch(AUTH_SIGNUP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: cleanEmail,
        password: securePassword,
        returnSecureToken: true,
      }),
    });

    const authData = await authRes.json();

    if (!authRes.ok || authData.error) {
      const errMsg = authData?.error?.message || 'Firebase registration failed';
      console.warn('Firebase Auth notice:', errMsg);

      // Handle already in use: attempt seamless sign in
      if (errMsg.includes('EMAIL_EXISTS')) {
        return loginFirebaseUser({ email: cleanEmail, password: securePassword });
      }

      return {
        success: false,
        error: errMsg.replace(/_/g, ' ').toLowerCase(),
      };
    }

    const uid = authData.localId;
    const idToken = authData.idToken;

    // 2. Set Display Name in Firebase
    if (params.name) {
      try {
        await fetch(AUTH_UPDATE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            idToken,
            displayName: params.name,
            returnSecureToken: true,
          }),
        });
      } catch (updErr) {
        console.warn('Profile name update notice:', updErr);
      }
    }

    // 3. Automatically save User Document in Cloud Firestore
    const userDoc: UserAccount = {
      id: uid,
      name: params.name || 'Registered Customer',
      phone: params.phone,
      email: cleanEmail,
      role: 'customer',
      locality: params.locality || 'Kozhikode',
      registeredAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      inquiriesCount: 0,
      status: 'Active',
    };

    try {
      const firestoreUrl = `${FIRESTORE_BASE_URL}/users/${uid}`;
      await fetch(firestoreUrl, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          fields: toFirestoreFields(userDoc as unknown as Record<string, unknown>),
        }),
      });
    } catch (fsErr) {
      console.warn('Firestore write notice (user stored locally):', fsErr);
    }

    const session: FirebaseSession = {
      idToken,
      refreshToken: authData.refreshToken,
      uid,
      email: cleanEmail,
      displayName: params.name,
    };

    try {
      localStorage.setItem('hb_firebase_session', JSON.stringify(session));
    } catch {}

    return { success: true, user: userDoc, session };
  } catch (err: any) {
    console.error('Firebase customer registration exception:', err);
    return { success: false, error: err?.message || 'Network error connecting to Firebase.' };
  }
}

/**
 * Automatically authenticates returning user against Firebase Auth
 */
export async function loginFirebaseUser(params: {
  email: string;
  password?: string;
}): Promise<{ success: boolean; user?: Partial<UserAccount>; session?: FirebaseSession; error?: string }> {
  try {
    const rawEmail = (params.email || '').trim().toLowerCase();
    const cleanEmail = rawEmail.includes('@') && rawEmail.includes('.')
      ? rawEmail
      : `${rawEmail.replace(/[^a-z0-9]/g, '') || 'user'}@enteshop.in`;
    const pass = params.password ?? '';
    if (!pass) {
      return { success: false, error: 'Password is required.' };
    }

    const authRes = await fetch(AUTH_SIGNIN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: cleanEmail,
        password: pass,
        returnSecureToken: true,
      }),
    });

    const authData = await authRes.json();

    if (!authRes.ok || authData.error) {
      const errMsg = authData?.error?.message || 'Invalid credentials';
      return {
        success: false,
        error: errMsg.replace(/_/g, ' ').toLowerCase(),
      };
    }

    const uid = authData.localId;
    const idToken = authData.idToken;

    const session: FirebaseSession = {
      idToken,
      refreshToken: authData.refreshToken,
      uid,
      email: cleanEmail,
      displayName: authData.displayName,
    };

    try {
      localStorage.setItem('hb_firebase_session', JSON.stringify(session));
    } catch {}

    // Fetch user profile from Firestore if available
    let profileData: Partial<UserAccount> = {
      id: uid,
      name: authData.displayName || cleanEmail.split('@')[0],
      email: cleanEmail,
      role: 'customer',
    };

    try {
      const firestoreUrl = `${FIRESTORE_BASE_URL}/users/${uid}`;
      const docRes = await fetch(firestoreUrl, {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (docRes.ok) {
        const docJson = await docRes.json();
        const parsed = fromFirestoreDocument<UserAccount>(docJson);
        if (parsed) {
          profileData = { ...profileData, ...parsed, id: uid };
        }
      }
    } catch (fsErr) {
      console.warn('Firestore fetch notice:', fsErr);
    }

    return { success: true, user: profileData, session };
  } catch (err: any) {
    console.error('Firebase login error:', err);
    return { success: false, error: err?.message || 'Network error connecting to Firebase.' };
  }
}

/**
 * Automatically creates business seller account in Firebase Auth & Firestore
 */
export async function registerFirebaseBusinessOwner(params: {
  ownerName: string;
  email: string;
  password?: string;
  phone: string;
  businessId: string;
  businessName: string;
  locality?: string;
}): Promise<{ success: boolean; uid?: string; error?: string }> {
  try {
    const rawEmail = (params.email || '').trim().toLowerCase();
    const cleanEmail = rawEmail.includes('@') && rawEmail.includes('.')
      ? rawEmail
      : `${(params.ownerName || 'owner').toLowerCase().replace(/[^a-z0-9]/g, '') || 'seller'}@enteshop.in`;
    const securePassword = params.password && params.password.length >= 6 ? params.password : 'Seller@123';

    let uid = `u-owner-${Date.now()}`;
    let idToken = '';

    const authRes = await fetch(AUTH_SIGNUP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: cleanEmail,
        password: securePassword,
        returnSecureToken: true,
      }),
    });

    const authData = await authRes.json();
    if (authRes.ok && authData.localId) {
      uid = authData.localId;
      idToken = authData.idToken;

      try {
        localStorage.setItem(
          'hb_firebase_session',
          JSON.stringify({
            idToken,
            refreshToken: authData.refreshToken,
            uid,
            email: cleanEmail,
            displayName: params.ownerName,
          } satisfies FirebaseSession)
        );
      } catch {}

      try {
        await fetch(AUTH_UPDATE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            idToken,
            displayName: params.ownerName,
            returnSecureToken: true,
          }),
        });
      } catch {}
    } else if (authData?.error?.message?.includes('EMAIL_EXISTS')) {
      const loginRes = await loginFirebaseUser({ email: cleanEmail, password: securePassword });
      if (loginRes.success && loginRes.session) {
        uid = loginRes.session.uid;
        idToken = loginRes.session.idToken;
      }
    }

    // Save profile to Firestore
    const ownerUser: UserAccount = {
      id: uid,
      name: params.ownerName,
      email: cleanEmail,
      phone: params.phone,
      role: 'customer', // kept as applicant until admin approves
      businessId: params.businessId,
      businessName: params.businessName,
      locality: params.locality || 'Kozhikode',
      status: 'Active',
      inquiriesCount: 0,
      registeredAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    try {
      const firestoreUrl = `${FIRESTORE_BASE_URL}/users/${uid}`;
      await fetch(firestoreUrl, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
        },
        body: JSON.stringify({
          fields: toFirestoreFields(ownerUser as unknown as Record<string, unknown>),
        }),
      });
    } catch (e) {
      console.warn('Firestore business owner doc notice:', e);
    }

    return { success: true, uid };
  } catch (err: any) {
    console.error('Firebase business registration notice:', err);
    return { success: false, error: err?.message };
  }
}

/**
 * Send a Firebase password reset email using Identity Toolkit sendOobCode.
 */
export async function sendFirebasePasswordReset(
  email: string
): Promise<{ success: boolean; error?: string }> {
  const cleanEmail = (email || '').trim().toLowerCase();
  const isValidFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);
  if (!isValidFormat) {
    return { success: false, error: 'Please enter a valid email address.' };
  }

  try {
    const res = await fetch(AUTH_OOB_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requestType: 'PASSWORD_RESET',
        email: cleanEmail,
      }),
    });

    const data = await res.json();
    if (!res.ok || data?.error) {
      const code = String(data?.error?.message || '');
      if (code.includes('EMAIL_NOT_FOUND')) {
        return { success: false, error: 'No account found with this email address.' };
      }
      if (code.includes('INVALID_EMAIL')) {
        return { success: false, error: 'Invalid email address format.' };
      }
      if (code.includes('TOO_MANY_ATTEMPTS_TRY_LATER')) {
        return { success: false, error: 'Too many reset attempts. Please wait a few minutes and try again.' };
      }
      if (code.includes('USER_DISABLED')) {
        return { success: false, error: 'This account has been disabled.' };
      }
      return {
        success: false,
        error: code ? code.replace(/_/g, ' ').toLowerCase() : 'Unable to send password reset email.',
      };
    }

    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Network error while sending reset email.',
    };
  }
}

/**
 * Sign in via Firebase Google OAuth popup and sync user session + profile.
 */
export async function loginWithFirebaseGoogle(): Promise<{
  success: boolean;
  cancelled?: boolean;
  user?: Partial<UserAccount>;
  session?: FirebaseSession;
  error?: string;
}> {
  try {
    const auth = getFirebaseAuth();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    const cred = await signInWithPopup(auth, provider);
    const firebaseUser = cred.user;
    const idToken = await firebaseUser.getIdToken();
    const refreshToken = firebaseUser.refreshToken || '';
    const uid = firebaseUser.uid;
    const email = (firebaseUser.email || '').trim().toLowerCase();
    const displayName =
      (firebaseUser.displayName || '').trim() ||
      (email ? email.split('@')[0] : 'Google User');

    const session: FirebaseSession = {
      idToken,
      refreshToken,
      uid,
      email,
      displayName,
    };

    try {
      localStorage.setItem('hb_firebase_session', JSON.stringify(session));
    } catch {}

    // Preserve existing Firestore profile (role, businessId, inquiriesCount, etc.) if returning user
    const existingDoc = await fetchFirestoreDoc<UserAccount>('users', uid);
    const nowIso = new Date().toISOString();
    const mergedUser: UserAccount = existingDoc
      ? {
          ...existingDoc,
          id: uid,
          name: existingDoc.name || displayName,
          email: existingDoc.email || email,
          lastLoginAt: nowIso,
        }
      : {
          id: uid,
          name: displayName,
          phone: firebaseUser.phoneNumber || '',
          email,
          role: 'customer',
          locality: 'Kozhikode',
          registeredAt: nowIso,
          lastLoginAt: nowIso,
          inquiriesCount: 0,
          status: 'Active',
        };

    await saveFirestoreUser(mergedUser);

    return { success: true, user: mergedUser, session };
  } catch (err: any) {
    const code = String(err?.code || '');
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return { success: false, cancelled: true };
    }
    if (code === 'auth/popup-blocked') {
      return {
        success: false,
        error: 'Popup was blocked by your browser. Please allow popups for this site and try again.',
      };
    }
    if (code === 'auth/unauthorized-domain') {
      return {
        success: false,
        error: 'This domain is not authorized for Google Sign-In in Firebase Console.',
      };
    }
    return {
      success: false,
      error: err?.message || 'Google Sign-In failed. Please try again.',
    };
  }
}

/**
 * Sign out of Firebase session
 */
export function logoutFirebaseUser(): void {
  try {
    localStorage.removeItem('hb_firebase_session');
    void signOut(getFirebaseAuth());
  } catch {}
}
