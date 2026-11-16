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
});

let accessToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

/**
 * Sets the token sent as `Authorization: Bearer` on every request.
 *
 * @param token The JWT access token, or `null` after logout.
 */
export function setAccessToken(token: string | null): void {
  accessToken = token;
}

/**
 * Registers the callback run when the API rejects the current token.
 *
 * @param handler Called on a 401 response to an authenticated request.
 */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

httpClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

httpClient.interceptors.response.use(undefined, (error: unknown) => {
  // A 401 on a request that carried a token means the session expired or
  // was revoked; a 401 on login just means wrong credentials.
  if (
    isAxiosError(error) &&
    error.response?.status === 401 &&
    error.config?.headers?.Authorization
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
