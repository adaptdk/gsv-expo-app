/**
 * GSV API client
 *
 * Mirrors the Flutter DefaultNetworkProvider endpoints.
 *
 * Endpoints used by the auth flow:
 *   POST {AUTH_API}/api/user/login/request   – request SMS code
 *   POST {AUTH_API}/api/user/login           – verify code → tokens
 *   POST {AUTH_API}/api/user/login/refresh   – refresh access token
 *   POST {APP_API}/api/create-user           – sign up (new user)
 *
 * All authenticated calls include:
 *   Authorization: Bearer <accessToken>
 */

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const AUTH_API_URL = 'https://auth-api.staging-5em2ouy-tfje5oaa26mxs.eu-5.platformsh.site';
const APP_API_URL  = 'https://app-api.staging-5em2ouy-tfje5oaa26mxs.eu-5.platformsh.site';

// ---------------------------------------------------------------------------
// Response types
// ---------------------------------------------------------------------------

export type TokenResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
};

export type SmsCodeResponse = {
  success: boolean;
  message: string;
};

export type ApiError =
  | { kind: 'network' }
  | { kind: 'http'; status: number }
  | { kind: 'user_not_found' }
  | { kind: 'invalid_code' }
  | { kind: 'token_expired' };

export type UserProfile = {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: {
    id: number;
    name: string;
    navision_account_no: string;
    logo: string | null;
    address: string;
    city: string;
    postal_code: string;
    is_kundeportal_user: boolean;
    responsible: {
      name: string;
      email: string;
      phone: string;
    } | null;
  };
  permission: {
    mobile_app: string[];
  };
};

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

async function post<T>(
  url: string,
  body: Record<string, unknown>,
  accessToken?: string,
): Promise<{ data: T } | { error: ApiError }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
  } catch {
    return { error: { kind: 'network' } };
  }

  if (!response.ok) {
    if (response.status === 401) return { error: { kind: 'token_expired' } };
    return { error: { kind: 'http', status: response.status } };
  }

  const data: T = await response.json();
  return { data };
}

async function get<T>(
  url: string,
  accessToken: string,
): Promise<{ data: T } | { error: ApiError }> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
    });
  } catch {
    return { error: { kind: 'network' } };
  }

  if (!response.ok) {
    if (response.status === 401) return { error: { kind: 'token_expired' } };
    return { error: { kind: 'http', status: response.status } };
  }

  const data: T = await response.json();
  return { data };
}

// ---------------------------------------------------------------------------
// Auth endpoints
// ---------------------------------------------------------------------------

/**
 * POST /api/user/login/request
 * Triggers an SMS OTP to the given Danish phone number.
 * Phone should already include the +45 prefix.
 */
export async function requestSmsCode(
  phone: string,
): Promise<{ success: boolean; error?: ApiError }> {
  const result = await post<SmsCodeResponse>(
    `${AUTH_API_URL}/api/user/login/request`,
    { phone },
  );

  if ('error' in result) return { success: false, error: result.error };

  // Flutter checks: success == false when message == 'user not found'
  if (result.data.message === 'user not found') {
    return { success: false, error: { kind: 'user_not_found' } };
  }

  return { success: true };
}

/**
 * POST /api/user/login
 * Validates the SMS OTP and returns access + refresh tokens.
 */
export async function verifyCode(
  phone: string,
  code: string,
): Promise<{ tokens: TokenResponse } | { error: ApiError }> {
  const result = await post<TokenResponse>(
    `${AUTH_API_URL}/api/user/login`,
    { phone, code },
  );

  if ('error' in result) return { error: result.error };

  // Flutter checks: success = parsedJson['access_token'] != false
  if (!result.data.access_token) {
    return { error: { kind: 'invalid_code' } };
  }

  return { tokens: result.data };
}

/**
 * POST /api/user/login/refresh
 * Exchanges a refresh token for a new access + refresh token pair.
 */
export async function refreshAccessToken(
  refreshToken: string,
): Promise<{ tokens: TokenResponse } | { error: ApiError }> {
  const result = await post<TokenResponse>(
    `${AUTH_API_URL}/api/user/login/refresh`,
    { refresh_token: refreshToken },
  );

  if ('error' in result) return { error: result.error };
  if (!result.data.access_token) return { error: { kind: 'token_expired' } };

  return { tokens: result.data };
}

/**
 * POST /api/create-user
 * Submits a sign-up request. Response 201 = success.
 */
export async function signUp(params: {
  companyName: string;
  name: string;
  phone: string;
  mail: string;
}): Promise<{ success: boolean; error?: ApiError }> {
  const result = await post<unknown>(
    `${APP_API_URL}/api/create-user`,
    {
      companyName: params.companyName,
      name: params.name,
      phone: params.phone,
      mail: params.mail,
    },
  );

  if ('error' in result) return { success: false, error: result.error };
  return { success: true };
}

/**
 * GET /api/users/auth0
 * Fetches the authenticated user's profile data.
 */
export async function fetchUserProfile(
  accessToken: string,
): Promise<{ profile: UserProfile } | { error: ApiError }> {
  const result = await get<{ data: UserProfile }>(
    `${AUTH_API_URL}/api/users/auth0`,
    accessToken,
  );
  if ('error' in result) return { error: result.error };
  return { profile: result.data.data };
}

// ---------------------------------------------------------------------------
// Authenticated fetch with auto-refresh
// ---------------------------------------------------------------------------

/**
 * Makes an authenticated GET request. On 401 it automatically attempts a
 * token refresh (one retry), calling onTokenRefreshed with new tokens so the
 * caller can persist them. If the refresh also fails, onSessionExpired is
 * called so the app can redirect to login.
 */
export async function authenticatedGet<T>(
  url: string,
  opts: {
    accessToken: string;
    refreshToken: string;
    onTokenRefreshed: (tokens: TokenResponse) => Promise<void>;
    onSessionExpired: () => void;
  },
): Promise<{ data: T } | null> {
  const first = await get<T>(url, opts.accessToken);

  if ('data' in first) return first;

  if (first.error.kind !== 'token_expired') return null;

  // Attempt token refresh
  const refresh = await refreshAccessToken(opts.refreshToken);
  if ('error' in refresh) {
    opts.onSessionExpired();
    return null;
  }

  await opts.onTokenRefreshed(refresh.tokens);

  const retry = await get<T>(url, refresh.tokens.access_token);
  if ('data' in retry) return retry;

  opts.onSessionExpired();
  return null;
}
