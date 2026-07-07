/**
 * @file JWT signing and verification helpers.
 * @author Orliany Quezada
 */
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UserDocument } from '../modules/user/model';

/**
 * Signs a JWT for a registered user.
 *
 * @param user - Persisted user document whose id, email and role become JWT claims.
 * @returns A signed JWT that expires in two hours and can authenticate protected REST/GraphQL requests.
 */
export function signToken(user: UserDocument): string {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: '2h' },
  );
}

/**
 * Verifies a JWT and returns its payload.
 *
 * @param token - Bearer token received from an authenticated client.
 * @returns The decoded JWT payload when the signature and expiration are valid.
 * @throws JsonWebTokenError or TokenExpiredError when the token is invalid or expired.
 */
export function verifyToken(token: string): jwt.JwtPayload {
  return jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
}
