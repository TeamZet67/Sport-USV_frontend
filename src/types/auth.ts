/** Roles a user can have (OpenAPI `UserRole`). */
export type UserRole = 'STUDENT' | 'ADMIN';

/** Account returned by the API (OpenAPI `User`). */
export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: UserRole;
  createdAt: string;
}

/** Payload for creating an account (OpenAPI `RegisterRequest`). */
export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
}

/** Credentials sent to log in (OpenAPI `LoginRequest`). */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Result of logging in (OpenAPI `AuthResponse`). The JWT itself is set as
 * an HttpOnly cookie and is not part of the body.
 */
export interface AuthResponse {
  tokenType: string;
  /** Token lifetime in seconds. */
  expiresIn: number;
  user: User;
}

/** Institutional email addresses accepted at registration. */
export const USV_EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@(student\.)?usv\.ro$/i;

/** Minimum password length required by the backend. */
export const PASSWORD_MIN_LENGTH = 8;
