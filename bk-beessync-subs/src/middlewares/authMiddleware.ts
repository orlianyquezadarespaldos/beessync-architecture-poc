/**
 * @file Authentication middleware for REST endpoints.
 * @author Orliany Quezada
 */
import { NextFunction, Request, Response } from 'express';
import { verifyToken } from '../services/tokenService';
import { sendError } from '../utils/http';

export interface AuthenticatedRequest extends Request {
  user?: {
    sub: string;
    email: string;
    role: string;
  };
}

/**
 * Requires a valid JWT for REST requests.
 *
 * @param req - Express request expected to include `Authorization: Bearer <token>`.
 * @param res - Express response used to return 401 errors when authentication fails.
 * @param next - Express callback invoked after a valid token is attached to `req.user`.
 * @returns A promise that resolves after continuing the middleware chain or sending an error response.
 */
export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    sendError(res, 401, 'Token de autorizacion requerido');
    return;
  }

  try {
    const token = header.replace('Bearer ', '');
    const payload = verifyToken(token);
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
