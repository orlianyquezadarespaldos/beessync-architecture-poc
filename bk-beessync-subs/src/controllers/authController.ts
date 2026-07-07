/**
 * @file REST authentication controller.
 * @author Orliany Quezada
 */
import { Request, Response } from 'express';
import { ZodError } from 'zod';
import { AuthServiceError, authService, publicUser } from '../modules/auth/service';
import { User } from '../modules/user/model';
import { sendError } from '../utils/http';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';

/**
 * Registers a user through REST.
 *
 * @param req - Express request whose body must contain the registration data.
 * @param res - Express response that receives `{ user, token }` on success or `{ error }` on failure.
 * @returns A promise that resolves after sending HTTP 201 for a created user or an error response.
 */
export async function register(req: Request, res: Response): Promise<void> {
  try {
    const payload = await authService.register(req.body);
    res.status(201).json(payload);
  } catch (error) {
    if (error instanceof ZodError) {
      sendError(res, 400, 'Datos de registro invalidos');
      return;
    }

    if (error instanceof AuthServiceError) {
      sendError(res, error.statusCode, error.message);
      return;
    }

    sendError(res, 500, 'No se pudo completar el registro');
  }
}

/**
 * Authenticates a user through REST.
 *
 * @param req - Express request whose body must contain email and password.
 * @param res - Express response that receives `{ user, token }` on success or `{ error }` on failure.
 * @returns A promise that resolves after sending the login payload or an authentication/validation error.
 */
export async function login(req: Request, res: Response): Promise<void> {
  try {
    const payload = await authService.login(req.body);
    res.json(payload);
  } catch (error) {
    if (error instanceof ZodError) {
      sendError(res, 400, 'Datos de inicio de sesion invalidos');
      return;
    }

    if (error instanceof AuthServiceError) {
      sendError(res, error.statusCode, error.message);
      return;
    }

    sendError(res, 500, 'No se pudo iniciar sesion');
  }
}

/**
 * Returns the authenticated REST user.
 *
 * @param req - Authenticated request with `req.user.sub` populated by `requireAuth`.
 * @param res - Express response that receives `{ user }` or a 404 error when the user no longer exists.
 * @returns A promise that resolves after sending the current public user.
 */
export async function me(req: AuthenticatedRequest, res: Response): Promise<void> {
  const user = await User.findById(req.user?.sub);
  if (!user) {
    sendError(res, 404, 'Usuario no encontrado');
    return;
  }

  res.json({ user: publicUser(user) });
}
