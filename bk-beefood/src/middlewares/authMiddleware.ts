/**
 * @file REST authentication middleware for bk-beefood.
 * @author Orliany Quezada
 */
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { sendError } from '../utils/http';

export interface AuthenticatedRequest extends Request {
  user?: {
    sub: string;
    email: string;
    role: string;
  };
}

/**
 * Requires a valid JWT for REST endpoints.
 *
 * @param req - Express request expected to include `Authorization: Bearer <token>`.
 * @param res - Express response used to send 401 errors when the token is missing or invalid.
 * @param next - Express callback invoked after JWT claims are attached to `req.user`.
 * @returns Nothing; it either continues the middleware chain or completes the response with an error.
 */
export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    sendError(res, 401, 'Token de autorizacion requerido');
    return;
  }

  try {
    const payload = jwt.verify(header.replace('Bearer ', ''), env.jwtSecret) as jwt.JwtPayload;
    req.user = {
      sub: String(payload.sub),
      email: String(payload.email),
      role: String(payload.role),
    };
    next();
  } catch {
    sendError(res, 401, 'Token invalido o expirado');
  }
}
