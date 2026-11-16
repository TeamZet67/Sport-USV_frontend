import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
} from '../types/auth';
import { httpClient } from './httpClient';

const LOGIN_PATH = '/auth/login';
const REGISTER_PATH = '/auth/register';
const ME_PATH = '/users/me';

/**
 * Logs in with email and password.
 *
 * @param credentials The email and password.
 * @return The access token and the user.
 */
export async function login(credentials: LoginRequest): Promise<AuthResponse> {
  const response = await httpClient.post<AuthResponse>(LOGIN_PATH, credentials);
  return response.data;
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
