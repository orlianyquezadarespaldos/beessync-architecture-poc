/**
 * @file Authentication module service.
 * @author Orliany Quezada
 */
import bcrypt from 'bcryptjs';
import { signToken } from '../../services/tokenService';
import { subscriptionService } from '../subscription/service';
import { User } from '../user/model';
import { loginSchema, registerSchema } from './interface';

export class AuthServiceError extends Error {
  statusCode: number;

  /**
   * Creates an authentication service error with an HTTP status code.
   *
   * @param statusCode - HTTP status code that the controller should send.
   * @param message - Public error message returned to the API client.
   * @returns An Error instance carrying the status code for REST error mapping.
   */
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

/**
 * Formats a user without exposing password data.
 *
 * @param user - User document or user-like object containing id, name, email and role.
 * @returns A public user DTO without `passwordHash` or internal persistence fields.
 */
export function publicUser(user: { _id?: unknown; id?: string; name: string; email: string; role: string }) {
  return {
    id: String(user._id || user.id),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export const authService = {
  /**
   * Registers a new auth user.
   *
   * @param input - Unknown request body expected to match `registerSchema`.
   * @returns The public user DTO and a signed JWT for immediate authentication.
   * @throws ZodError when the payload is invalid, or AuthServiceError when the email already exists.
   */
  async register(input: unknown) {
    const data = registerSchema.parse(input);
    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      throw new AuthServiceError(409, 'Correo ya registrado');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash,
    });
    const subscription = await subscriptionService.ensureTrialForUser(user.id);

    return { user: publicUser(user), token: signToken(user), subscription };
  },
  /**
   * Authenticates an existing user by email and password.
   *
   * @param input - Unknown request body expected to match `loginSchema`.
   * @returns The public user DTO and a signed JWT when credentials are valid.
   * @throws ZodError when the payload is invalid, or AuthServiceError when credentials are incorrect.
   */
  async login(input: unknown) {
    const data = loginSchema.parse(input);
    const user = await User.findOne({ email: data.email });
    if (!user) {
      throw new AuthServiceError(401, 'Credenciales invalidas');
    }

    const passwordMatches = await bcrypt.compare(data.password, user.passwordHash);
    if (!passwordMatches) {
      throw new AuthServiceError(401, 'Credenciales invalidas');
    }

    return { user: publicUser(user), token: signToken(user) };
  },
};
