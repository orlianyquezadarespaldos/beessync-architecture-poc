/**
 * @file GraphQL context builder for bk-beefood.
 * @author Orliany Quezada
 */
import { Request } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface GraphqlUser {
  sub: string;
  email: string;
  role: string;
  token: string;
}

export interface GraphqlContext {
  user?: GraphqlUser;
}

/**
 * Builds the GraphQL context from a valid JWT.
 *
 * @param args - Apollo context arguments containing the Express request.
 * @param args.req - Express request that may include `Authorization: Bearer <token>`.
 * @returns A context with `user` when the JWT is valid, or an empty context for anonymous/invalid requests.
 */
export async function buildContext({ req }: { req: Request }): Promise<GraphqlContext> {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return {};
  }

  const token = header.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
    return {
      user: {
        sub: String(payload.sub),
        email: String(payload.email),
        role: String(payload.role),
        token,
      },
    };
  } catch {
    return {};
  }
}
