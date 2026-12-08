import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { clearCachedUserState, ensureUserProfile } from '../game/firebaseStorage';

export const PENDING_GOOGLE_REDIRECT_KEY = 'tm_pending_google_redirect';
export const REOPEN_CLOUD_SAVES_KEY = 'tm_reopen_cloud_saves';

function safeSessionGet(key: string): string | null {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeSessionSet(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage restrictions
  }
}

function safeSessionRemove(key: string): void {
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(key);
    }
  } catch {
    // Ignore storage restrictions
  }
}

function extractReadableAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (parsed?.error) {
      if (/permission|insufficient/i.test(parsed.error)) {
        return 'Account profile sync was denied by cloud rules. Verify your Google account email and try again.';
      }
      return parsed.error;
    }
  } catch {
    // non-JSON error
  }
  return raw || 'Google sign-in failed.';
}

function mapFirebaseAuthError(err: unknown, embedded: boolean): string {
  const code = (err as { code?: string })?.code ?? '';
  if (code === 'auth/popup-blocked') {
    return embedded
      ? 'Sign-in popup was blocked inside this embedded preview. Click "Open in Full Tab to Sign In" below or allow popups.'
      : 'Sign-in popup was blocked by your browser. Allow popups or use Full-Page Google Sign-In below.';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return embedded
      ? 'Sign-in window closed before finishing. If it stayed blank white in this embedded preview, click "Open in Full Tab to Sign In" below.'
      : 'Sign-in window closed before finishing. Try again or use Full-Page Google Sign-In below.';
  }
  if (code === 'auth/web-storage-unsupported') {
    return embedded
      ? 'Third-party browser storage is disabled in this embedded preview. Click "Open in Full Tab to Sign In" below.'
      : 'Browser storage is restricted for popup auth. Try Full-Page Google Sign-In below or enable cookies/storage.';
  }
  if (code === 'auth/unauthorized-domain') {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
    return `Google sign-in is not authorized on ${host}. Open the hosted preview URL to sign in.`;
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Google Sign-In is not enabled for this Firebase project yet.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network request failed while contacting Google Sign-In. Check your connection and try again.';
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return 'An account already exists with this email using a different sign-in method.';
  }
  return extractReadableAuthError(err);
}

function detectEmbeddedIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

interface InternalAuthWithResolver {
  _popupRedirectResolver?: {
    _initialize?: (authInstance: Auth) => Promise<unknown>;
    _originValidation?: (authInstance: Auth) => Promise<unknown>;
  };
}

interface FirebaseContextValue {
  authReady: boolean;
  user: User | null;
  authBusy: boolean;
  authError: string | null;
  isEmbeddedIframe: boolean;
  signInWithGoogle: () => Promise<User | null>;
  signInWithGoogleRedirect: () => Promise<void>;
  cancelSignIn: () => void;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isEmbeddedIframe] = useState<boolean>(() => detectEmbeddedIframe());
  const attemptIdRef = useRef(0);

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        safeSessionRemove(PENDING_GOOGLE_REDIRECT_KEY);
        void ensureUserProfile(nextUser).catch((err) => {
          console.error('Failed to sync user profile:', err);
        });
      }
    });

    // Complete any pending top-level redirect sign-in and pre-warm popup iframe resolver
    // so window.open runs inside the user click gesture without async delay.
    void auth
      .authStateReady()
      .then(async () => {
        if (!active) return;
        const hadPendingRedirect = safeSessionGet(PENDING_GOOGLE_REDIRECT_KEY) === '1';
        safeSessionRemove(PENDING_GOOGLE_REDIRECT_KEY);

        try {
          const redirectCred = await getRedirectResult(auth);
          if (redirectCred?.user && active) {
            await ensureUserProfile(redirectCred.user);
          } else if (hadPendingRedirect && !auth.currentUser && active) {
            setAuthError(
              'Full-page Google sign-in returned without an active session (your browser may be blocking third-party storage for firebaseapp.com). Allow third-party cookies/site data for this tab or retry Continue with Google.',
            );
          }
        } catch (err) {
          if (active) {
            setAuthError(mapFirebaseAuthError(err, detectEmbeddedIframe()));
          }
        }

        const internalAuth = auth as unknown as InternalAuthWithResolver;
        const resolver = internalAuth._popupRedirectResolver;
        if (resolver?._initialize) {
          void resolver._initialize(auth).catch(() => undefined);
        }
        if (resolver?._originValidation) {
          void resolver._originValidation(auth).catch(() => undefined);
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    const attemptId = ++attemptIdRef.current;
    setAuthBusy(true);
    setAuthError(null);
    const embedded = detectEmbeddedIframe();
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (attemptId !== attemptIdRef.current) return cred.user;
      try {
        await ensureUserProfile(cred.user);
      } catch (profileErr) {
        if (attemptId === attemptIdRef.current) {
          setAuthError(extractReadableAuthError(profileErr));
        }
      }
      return cred.user;
    } catch (err) {
      if (attemptId === attemptIdRef.current) {
        setAuthError(mapFirebaseAuthError(err, embedded));
      }
      return null;
    } finally {
      if (attemptId === attemptIdRef.current) {
        setAuthBusy(false);
      }
    }
  }, []);

  const signInWithGoogleRedirect = useCallback(async (): Promise<void> => {
    const embedded = detectEmbeddedIframe();
    if (embedded) {
      setAuthError(
        'Redirect sign-in cannot run inside an embedded frame. Click "Open in Full Tab to Sign In" below.',
      );
      return;
    }
    const attemptId = ++attemptIdRef.current;
    setAuthBusy(true);
    setAuthError(null);
    safeSessionSet(PENDING_GOOGLE_REDIRECT_KEY, '1');
    safeSessionSet(REOPEN_CLOUD_SAVES_KEY, '1');
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (err) {
      safeSessionRemove(PENDING_GOOGLE_REDIRECT_KEY);
      safeSessionRemove(REOPEN_CLOUD_SAVES_KEY);
      if (attemptId === attemptIdRef.current) {
        setAuthError(mapFirebaseAuthError(err, false));
        setAuthBusy(false);
      }
    }
  }, []);

  const cancelSignIn = useCallback(() => {
    attemptIdRef.current += 1;
    safeSessionRemove(PENDING_GOOGLE_REDIRECT_KEY);
    safeSessionRemove(REOPEN_CLOUD_SAVES_KEY);
    setAuthBusy(false);
    setAuthError(null);
  }, []);

  const signOutUser = useCallback(async () => {
    const attemptId = ++attemptIdRef.current;
    setAuthBusy(true);
    setAuthError(null);
    const prevUid = auth.currentUser?.uid;
    try {
      await signOut(auth);
      clearCachedUserState(prevUid);
    } catch (err) {
      if (attemptId === attemptIdRef.current) {
        setAuthError(err instanceof Error ? err.message : 'Sign-out failed.');
      }
    } finally {
      if (attemptId === attemptIdRef.current) {
        setAuthBusy(false);
      }
    }
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <FirebaseContext.Provider
      value={{
        authReady,
        user,
        authBusy,
        authError,
        isEmbeddedIframe,
        signInWithGoogle,
        signInWithGoogleRedirect,
        cancelSignIn,
        signOutUser,
        clearAuthError,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebaseAuth(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebaseAuth must be used inside FirebaseProvider');
  }
  return ctx;
}
