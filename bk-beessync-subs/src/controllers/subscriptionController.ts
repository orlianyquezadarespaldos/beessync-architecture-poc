/**
 * @file REST controller for subscriptions.
 * @author Orliany Quezada
 */
import { Request, Response } from 'express';
import { ZodError } from 'zod';
import { SubscriptionServiceError, subscriptionService } from '../modules/subscription/service';
import { sendError } from '../utils/http';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';

function handleSubscriptionError(res: Response, error: unknown, fallback: string): void {
  if (error instanceof ZodError) {
    sendError(res, 400, 'Datos de suscripcion invalidos');
    return;
  }

  if (error instanceof SubscriptionServiceError) {
    sendError(res, error.statusCode, error.message);
    return;
  }

  sendError(res, 500, fallback);
}

/**
 * Creates a subscription through REST.
 *
 * @param req - Express request whose body must contain the subscription data.
 * @param res - Express response that receives `{ subscription }` on success or `{ error }` on failure.
 * @returns A promise that resolves after sending HTTP 201 or an error response.
 */
export async function createSubscription(req: Request, res: Response): Promise<void> {
  try {
    const subscription = await subscriptionService.create(req.body);
    res.status(201).json({ subscription });
  } catch (error) {
    handleSubscriptionError(res, error, 'No se pudo crear la suscripcion');
  }
}

/**
 * Lists subscriptions through REST.
 *
 * @param req - Express request that may include `userId` as a query parameter.
 * @param res - Express response that receives `{ subscriptions }`.
 * @returns A promise that resolves after sending the filtered subscription list.
 */
export async function listSubscriptions(req: Request, res: Response): Promise<void> {
  const subscriptions = await subscriptionService.list({ userId: req.query.userId as string | undefined });
  res.json({ subscriptions });
}

/**
 * Gets a subscription by id through REST.
 *
 * @param req - Express request with `id` as a route parameter.
 * @param res - Express response that receives `{ subscription }` or a 404 error.
 * @returns A promise that resolves after sending the subscription lookup result.
 */
export async function getSubscription(req: Request, res: Response): Promise<void> {
  const subscription = await subscriptionService.findById(req.params.id);
  if (!subscription) {
    sendError(res, 404, 'Suscripcion no encontrada');
    return;
  }
  res.json({ subscription });
}


/**
 * Updates a subscription through REST.
 *
 * @param req - Express request with `id` as a route parameter and update fields in the body.
 * @param res - Express response that receives `{ subscription }` or an error payload.
 * @returns A promise that resolves after sending the updated subscription or an error response.
 */
export async function updateSubscription(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const existing = await subscriptionService.findById(req.params.id);
    if (!existing) {
      sendError(res, 404, 'Suscripcion no encontrada');
      return;
    }
    if (String(existing.userId) !== req.user?.sub && req.user?.role !== 'ADMIN') {
      sendError(res, 403, 'Acceso prohibido: no tienes permisos sobre esta suscripcion');
      return;
    }
    const subscription = await subscriptionService.update(req.params.id, req.body);
    res.json({ subscription });
  } catch (error) {
    handleSubscriptionError(res, error, 'No se pudo actualizar la suscripcion');
  }
}

/**
 * Soft-deletes a subscription through REST.
 *
 * @param req - Express request with `id` as a route parameter.
 * @param res - Express response that receives `{ subscription }` or a 404 error.
 * @returns A promise that resolves after sending the soft-deleted subscription.
 */
export async function deleteSubscription(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const existing = await subscriptionService.findById(req.params.id);
    if (!existing) {
      sendError(res, 404, 'Suscripcion no encontrada');
      return;
    }
    if (String(existing.userId) !== req.user?.sub && req.user?.role !== 'ADMIN') {
      sendError(res, 403, 'Acceso prohibido: no tienes permisos sobre esta suscripcion');
      return;
    }
    const subscription = await subscriptionService.remove(req.params.id);
    res.json({ subscription });
  } catch (error) {
    handleSubscriptionError(res, error, 'No se pudo eliminar la suscripcion');
  }
}
