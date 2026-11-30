import { UserAccount } from '../types';

export const FIREBASE_CONFIG = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAreasrZKV0_sYHJAU18WEjoKWAPZ7A3Cc',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'enteshop-633d2.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'enteshop-633d2',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'enteshop-633d2.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '276516934666',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:276516934666:web:faaed8e1ed31ffb7087bf3',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-VL4X9ZDJ6E',
};

const AUTH_SIGNUP_URL = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_CONFIG.apiKey}`;
const AUTH_SIGNIN_URL = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_CONFIG.apiKey}`;
const AUTH_UPDATE_URL = `https://identitytoolkit.googleapis.com/v1/accounts:update?key=${FIREBASE_CONFIG.apiKey}`;

export interface FirebaseSession {
  idToken: string;
  refreshToken: string;
  uid: string;
  email: string;
  displayName?: string;
}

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
      const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents/users/${uid}`;
      await fetch(firestoreUrl, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          fields: {
            id: { stringValue: uid },
            name: { stringValue: params.name || 'Registered Customer' },
            email: { stringValue: cleanEmail },
            phone: { stringValue: params.phone },
            role: { stringValue: 'customer' },
            locality: { stringValue: params.locality || 'Kozhikode' },
            status: { stringValue: 'Active' },
            registeredAt: { stringValue: new Date().toISOString() },
          },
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
    const pass = params.password || 'Customer@123';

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
      const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents/users/${uid}`;
      const docRes = await fetch(firestoreUrl, {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (docRes.ok) {
        const docJson = await docRes.json();
        const fields = docJson.fields;
        if (fields) {
          if (fields.name?.stringValue) profileData.name = fields.name.stringValue;
          if (fields.role?.stringValue) profileData.role = fields.role.stringValue as any;
          if (fields.phone?.stringValue) profileData.phone = fields.phone.stringValue;
          if (fields.businessId?.stringValue) profileData.businessId = fields.businessId.stringValue;
          if (fields.businessName?.stringValue) profileData.businessName = fields.businessName.stringValue;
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
    }

    // Save profile to Firestore
    try {
      const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents/users/${uid}`;
      await fetch(firestoreUrl, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
        },
        body: JSON.stringify({
          fields: {
            id: { stringValue: uid },
            name: { stringValue: params.ownerName },
            email: { stringValue: cleanEmail },
            phone: { stringValue: params.phone },
            role: { stringValue: 'customer' }, // kept as applicant until admin approves
            businessId: { stringValue: params.businessId },
            businessName: { stringValue: params.businessName },
            locality: { stringValue: params.locality || 'Kozhikode' },
            status: { stringValue: 'Active' },
            registeredAt: { stringValue: new Date().toISOString() },
          },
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
 * Sign out of Firebase session
 */
export function logoutFirebaseUser(): void {
  try {
    localStorage.removeItem('hb_firebase_session');
  } catch {}
}
