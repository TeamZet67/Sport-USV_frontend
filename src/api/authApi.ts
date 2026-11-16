import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
} from '../types/auth';
import { httpClient } from './httpClient';

const LOGIN_PATH = '/auth/login';
const REGISTER_PATH = '/auth/register';
const LOGOUT_PATH = '/auth/logout';
const ME_PATH = '/users/me';

/**
 * Logs in with email and password. The backend sets the JWT as an
 * HttpOnly cookie.
 *
 * @param credentials The email and password.
 * @return The token lifetime and the user.
 */
export async function login(credentials: LoginRequest): Promise<AuthResponse> {
  const response = await httpClient.post<AuthResponse>(LOGIN_PATH, credentials);
  return response.data;
}

/**
 * Asks the backend to delete the HttpOnly auth cookie, which scripts
 * cannot remove themselves.
 */
export async function logout(): Promise<void> {
  await httpClient.post(LOGOUT_PATH);
}

/**
 * Creates a student account with a USV email address.
 *
 * @param input The account data.
 * @return The created user.
 */
export async function register(input: RegisterRequest): Promise<User> {
  const response = await httpClient.post<User>(REGISTER_PATH, input);
  return response.data;
}

/**
 * Fetches the profile of the logged-in user.
 *
 * @return The current user.
 */
export async function getCurrentUser(): Promise<User> {
  const response = await httpClient.get<User>(ME_PATH);
  return response.data;
}
