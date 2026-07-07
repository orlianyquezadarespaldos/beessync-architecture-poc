/**
 * @file REST controller for deployment notification events.
 * @author Orliany Quezada
 */
import { Request, Response } from 'express';
import { z } from 'zod';
import { env } from '../config/env';
import { buildDeploymentSms, sendSms } from '../services/smsService';
import { eventStore } from '../stores/eventStore';
import { sendError } from '../utils/http';

export const eventSchema = z.object({
  eventType: z.literal('DEPLOYMENT_STATUS_CHANGED'),
  deploymentId: z.string().min(1),
  restaurantId: z.string().min(1),
  enterpriseId: z.string().min(1).optional(),
  domain: z.string().min(3),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED']),
  phone: z.string().min(8).optional(),
  occurredAt: z.string().datetime(),
}).strict();

/**
 * Receives a deployment event and keeps it in process memory.
 *
 * @param req - Express request whose body must match the deployment event schema.
 * @param res - Express response that receives `{ event }` or a validation error.
 * @returns A promise that resolves after optional SMS processing, in-memory event storage and HTTP 201 response.
 */
export async function receiveDeploymentEvent(req: Request, res: Response): Promise<void> {
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 400, 'Evento de despliegue invalido');
    return;
  }

  const data = parsed.data;
  const phone = data.phone || env.testPhone || undefined;
  const smsMessage = buildDeploymentSms(data.domain, data.status);
  const smsResult = await sendSms(phone, smsMessage);

  const event = eventStore.create({
    eventType: data.eventType,
    deploymentId: data.deploymentId,
    restaurantId: data.restaurantId,
    enterpriseId: data.enterpriseId,
    domain: data.domain,
    status: data.status,
    phone,
    smsStatus: smsResult.status,
    smsProvider: smsResult.provider,
    smsMessage: smsResult.message,
    smsError: smsResult.error,
    occurredAt: new Date(data.occurredAt),
    receivedAt: new Date(),
  });

  res.status(201).json({ event });
}

/**
 * Lists stored deployment events.
 *
 * @param _req - Express request; query and body are not used.
 * @param res - Express response that receives `{ events }`.
 * @returns A promise that resolves after sending events ordered by newest receipt date.
 */
export async function listEvents(_req: Request, res: Response): Promise<void> {
  const events = eventStore.list();
  res.json({ events });
}

/**
 * Returns one stored deployment event.
 *
 * @param req - Express request containing the event id in `req.params.id`.
 * @param res - Express response that receives `{ event }` or a 404 error.
 * @returns A promise that resolves after sending the event lookup result.
 */
export async function getEvent(req: Request, res: Response): Promise<void> {
  const event = eventStore.findById(req.params.id);
  if (!event) {
    sendError(res, 404, 'Evento no encontrado');
    return;
  }

  res.json({ event });
}
