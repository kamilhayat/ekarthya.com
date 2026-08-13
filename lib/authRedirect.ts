const DEFAULT_CALLBACK = '/';

/** Allow only same-origin relative paths to prevent open redirects. */
export function sanitizeCallbackUrl(
  callbackUrl: string | null | undefined,
  fallback = DEFAULT_CALLBACK,
): string {
  if (!callbackUrl?.trim()) return fallback;

  try {
    const decoded = decodeURIComponent(callbackUrl.trim());
    if (!decoded.startsWith('/') || decoded.startsWith('//')) return fallback;
    return decoded;
  } catch {
    return fallback;
  }
}

export function getSignInUrl(callbackUrl?: string): string {
  if (!callbackUrl || callbackUrl === DEFAULT_CALLBACK) return '/sign-in';
  return `/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`;
}

export function getSignUpUrl(callbackUrl?: string): string {
  if (!callbackUrl || callbackUrl === DEFAULT_CALLBACK) return '/sign-up';
  return `/sign-up?callbackUrl=${encodeURIComponent(callbackUrl)}`;
}

export function resolvePostAuthRedirect(
  callbackUrl: string | undefined,
  role?: string,
): string {
  if (callbackUrl && callbackUrl !== DEFAULT_CALLBACK) {
    return callbackUrl;
  }

  return role === 'admin' ? '/admin' : DEFAULT_CALLBACK;
}
