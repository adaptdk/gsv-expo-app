/**
 * AuthContext
 *
 * Manages session state for the app, mirroring Flutter's SessionProvider.
 *
 * Session states:
 *   loading       – reading stored tokens from SecureStore on app launch
 *   authenticated – valid access + refresh tokens present
 *   anonymous     – user chose "brug app uden login" (no tokens stored)
 *   unauthenticated – no session; should show login screen
 *
 * Token storage:
 *   Uses expo-secure-store → iOS Keychain / Android Keystore.
 *   Keys: gsv_access_token, gsv_refresh_token
 *   (More secure than the Flutter app which used plain SharedPreferences)
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from 'react';
import * as SecureStore from 'expo-secure-store';
import { type TokenResponse, type UserProfile, refreshAccessToken, fetchUserProfile } from './api';

// ---------------------------------------------------------------------------
// SecureStore keys
// ---------------------------------------------------------------------------

const KEY_ACCESS_TOKEN   = 'gsv_access_token';
const KEY_REFRESH_TOKEN  = 'gsv_refresh_token';
const KEY_ANONYMOUS_MODE = 'gsv_anonymous';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type AuthStatus =
  | 'loading'
  | 'authenticated'
  | 'anonymous'
  | 'unauthenticated';

type AuthState = {
  status: AuthStatus;
  accessToken: string | null;
  refreshToken: string | null;
  profile: UserProfile | null;
};

type AuthAction =
  | { type: 'RESTORE'; accessToken: string; refreshToken: string; profile: UserProfile | null }
  | { type: 'RESTORE_ANONYMOUS' }
  | { type: 'RESTORE_NONE' }
  | { type: 'SIGN_IN'; accessToken: string; refreshToken: string; profile: UserProfile | null }
  | { type: 'SIGN_OUT' }
  | { type: 'USE_ANONYMOUSLY' }
  | { type: 'TOKEN_REFRESHED'; accessToken: string; refreshToken: string }
  | { type: 'PROFILE_LOADED'; profile: UserProfile };

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'RESTORE':
      return {
        status: 'authenticated',
        accessToken: action.accessToken,
        refreshToken: action.refreshToken,
        profile: action.profile,
      };
    case 'RESTORE_ANONYMOUS':
      return { status: 'anonymous', accessToken: null, refreshToken: null, profile: null };
    case 'RESTORE_NONE':
      return { status: 'unauthenticated', accessToken: null, refreshToken: null, profile: null };
    case 'SIGN_IN':
      return {
        status: 'authenticated',
        accessToken: action.accessToken,
        refreshToken: action.refreshToken,
        profile: action.profile,
      };
    case 'SIGN_OUT':
      return { status: 'unauthenticated', accessToken: null, refreshToken: null, profile: null };
    case 'USE_ANONYMOUSLY':
      return { status: 'anonymous', accessToken: null, refreshToken: null, profile: null };
    case 'TOKEN_REFRESHED':
      return {
        ...state,
        accessToken: action.accessToken,
        refreshToken: action.refreshToken,
      };
    case 'PROFILE_LOADED':
      return { ...state, profile: action.profile };
    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Context value type
// ---------------------------------------------------------------------------

type AuthContextValue = {
  status: AuthStatus;
  accessToken: string | null;
  profile: UserProfile | null;
  /** Call after a successful OTP verification to start an authenticated session. */
  signIn: (tokens: TokenResponse) => Promise<void>;
  /** Clears stored tokens and returns to unauthenticated state. */
  signOut: () => Promise<void>;
  /** Lets the user bypass login ("Brug app uden login"). */
  useAnonymously: () => Promise<void>;
};

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const AuthContext = createContext<AuthContextValue | null>(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, {
    status: 'loading',
    accessToken: null,
    refreshToken: null,
    profile: null,
  });

  // On mount: restore session from SecureStore (mirrors loadStoredSession)
  useEffect(() => {
    (async () => {
      try {
        const [stored_access, stored_refresh] = await Promise.all([
          SecureStore.getItemAsync(KEY_ACCESS_TOKEN),
          SecureStore.getItemAsync(KEY_REFRESH_TOKEN),
        ]);

        const anonymousMode = await SecureStore.getItemAsync(KEY_ANONYMOUS_MODE);
        if (anonymousMode === 'true') {
          dispatch({ type: 'RESTORE_ANONYMOUS' });
          return;
        }

        if (stored_access && stored_refresh) {
          // Try to silently refresh if we have stored tokens
          let activeToken = stored_access;
          const refreshResult = await refreshAccessToken(stored_refresh);
          if ('tokens' in refreshResult) {
            activeToken = refreshResult.tokens.access_token;
            await Promise.all([
              SecureStore.setItemAsync(KEY_ACCESS_TOKEN, refreshResult.tokens.access_token),
              SecureStore.setItemAsync(KEY_REFRESH_TOKEN, refreshResult.tokens.refresh_token),
            ]);
          }
          // Fetch profile with the active token
          const profileResult = await fetchUserProfile(activeToken);
          dispatch({
            type: 'RESTORE',
            accessToken: activeToken,
            refreshToken: 'tokens' in refreshResult ? refreshResult.tokens.refresh_token : stored_refresh,
            profile: 'profile' in profileResult ? profileResult.profile : null,
          });
        } else {
          dispatch({ type: 'RESTORE_NONE' });
        }
      } catch {
        dispatch({ type: 'RESTORE_NONE' });
      }
    })();
  }, []);

  const signIn = useCallback(async (tokens: TokenResponse) => {
    await Promise.all([
      SecureStore.setItemAsync(KEY_ACCESS_TOKEN, tokens.access_token),
      SecureStore.setItemAsync(KEY_REFRESH_TOKEN, tokens.refresh_token),
      SecureStore.deleteItemAsync(KEY_ANONYMOUS_MODE),
    ]);
    // Fetch profile immediately after sign-in
    const profileResult = await fetchUserProfile(tokens.access_token);
    dispatch({
      type: 'SIGN_IN',
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      profile: 'profile' in profileResult ? profileResult.profile : null,
    });
  }, []);

  const signOut = useCallback(async () => {
    await Promise.all([
      SecureStore.deleteItemAsync(KEY_ACCESS_TOKEN),
      SecureStore.deleteItemAsync(KEY_REFRESH_TOKEN),
      SecureStore.deleteItemAsync(KEY_ANONYMOUS_MODE),
    ]);
    dispatch({ type: 'SIGN_OUT' });
  }, []);

  const useAnonymously = useCallback(async () => {
    await SecureStore.setItemAsync(KEY_ANONYMOUS_MODE, 'true');
    dispatch({ type: 'USE_ANONYMOUSLY' });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        status: state.status,
        accessToken: state.accessToken,
        profile: state.profile,
        signIn,
        signOut,
        useAnonymously,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
