import type { User } from '../types/auth';

const SESSION_KEY = 'sportUsv.session';

/** The logged-in user's token, kept between page reloads. */
export interface Session {
  accessToken: string;
  /** Expiry time, in milliseconds since the epoch. */
  expiresAt: number;
  user: User;
}

const isSession = (value: unknown): value is Session => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const session = value as Partial<Session>;
  return (
    typeof session.accessToken === 'string' &&
    typeof session.expiresAt === 'number' &&
    typeof session.user === 'object' &&
    session.user !== null
  );
};

/**
 * Reads the stored session, discarding it when it is missing, corrupt or
 * expired.
 *
 * @return The valid session, or `null`.
 */
export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (isSession(parsed) && parsed.expiresAt > Date.now()) {
      return parsed;
    }
  } catch {
    // Storage blocked or corrupt data: treat as logged out.
  }
  clearSession();
  return null;
}

/**
 * Stores the session so the user stays logged in after a reload.
 *
 * @param session The session to store.
 */
export function saveSession(session: Session): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Storage unavailable: the session lasts only for this page.
  }
}

/** Removes the stored session. */
export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Nothing to clear.
  }
}
