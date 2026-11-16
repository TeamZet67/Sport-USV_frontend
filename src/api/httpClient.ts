import axios, { isAxiosError } from 'axios';

/** Base URL used when `VITE_API_BASE_URL` is not configured. */
export const DEFAULT_API_BASE_URL = 'http://localhost:8000/api/v1';

/** Error body returned by the backend (OpenAPI `Error` schema). */
export interface ApiError {
  status: number;
  error: string;
  message: string;
  timestamp: string;
}

/** Axios instance configured for the Sport Management USV API. */
export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
  // The JWT lives in an HttpOnly cookie set by the backend; the browser
  // attaches it, and frontend code never sees it.
  withCredentials: true,
});

/** Login answers 401 for wrong credentials, not for an expired session. */
const LOGIN_PATH = '/auth/login';

let unauthorizedHandler: (() => void) | null = null;

/**
 * Registers the callback run when the API rejects the session cookie.
 *
 * @param handler Called on a 401 response while logged in, or `null`
 *   when logged out.
 */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

httpClient.interceptors.response.use(undefined, (error: unknown) => {
  // While logged in, a 401 means the session expired or was revoked; a 401
  // on login just means wrong credentials.
  if (
    isAxiosError(error) &&
    error.response?.status === 401 &&
    error.config?.url !== LOGIN_PATH
  ) {
    unauthorizedHandler?.();
  }
  return Promise.reject(error);
});

const isApiError = (data: unknown): data is ApiError =>
  typeof data === 'object' &&
  data !== null &&
  typeof (data as Partial<ApiError>).message === 'string';

/**
 * Extracts a user-facing message from an error thrown by the HTTP client.
 *
 * @param error The error caught from an API call.
 * @return The backend message when available, otherwise a generic one.
 */
export function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (isApiError(error.response?.data)) {
      return error.response.data.message;
    }
    if (!error.response) {
      return 'Serverul nu poate fi contactat. Verificați conexiunea.';
    }
  }
  return 'A apărut o eroare neașteptată.';
}
