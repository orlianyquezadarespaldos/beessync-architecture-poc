/**
 * @file REST controller for deployment simulation.
 * @author Orliany Quezada
 */
import { Request, Response } from 'express';
import { z } from 'zod';
import { sendDeploymentCompletedEvent } from '../services/notificationService';
import { deploymentStore } from '../stores/deploymentStore';
import { sendError } from '../utils/http';

export const deploymentSchema = z.object({
  restaurantId: z.string().min(1),
  domain: z.string().min(3).regex(/^[a-z0-9.-]+$/),
  template: z.enum(['basic', 'modern', 'premium']),
}).strict();

/**
 * Creates and completes a simulated deployment.
 *
 * @param req - Express request whose body must contain `restaurantId`, `domain` and `template`.
 * @param res - Express response that receives `{ deployment }` or a validation/conflict error.
 * @returns A promise that resolves after creating the in-memory deployment, attempting event delivery and sending HTTP 201.
 */
export async function createDeployment(req: Request, res: Response): Promise<void> {
  const parsed = deploymentSchema.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 400, 'Datos de despliegue invalidos');
    return;
  }

  const data = parsed.data;
  const domain = data.domain.toLowerCase();
  const duplicate = deploymentStore.findByDomain(domain);
  if (duplicate) {
    sendError(res, 409, 'El dominio ya tiene un despliegue');
    return;
  }

  const deployment = deploymentStore.create({
    restaurantId: data.restaurantId,
    domain,
    template: data.template,
    status: 'PENDING',
    notificationStatus: 'PENDING',
  });

  deploymentStore.update(deployment, { status: 'IN_PROGRESS' });
  deploymentStore.update(deployment, { status: 'COMPLETED' });

  try {
    await sendDeploymentCompletedEvent(deployment);
    deploymentStore.update(deployment, { notificationStatus: 'SENT', eventDeliveryError: undefined });
  } catch (error) {
    deploymentStore.update(deployment, {
      notificationStatus: 'FAILED',
      eventDeliveryError: error instanceof Error ? error.message : 'Error desconocido de notificacion',
    });
  }

  res.status(201).json({ deployment });
}

/**
 * Lists simulated deployments.
 *
 * @param _req - Express request; query and body are not used.
 * @param res - Express response that receives `{ deployments }`.
 * @returns A promise that resolves after sending deployments ordered by newest first.
 */
export async function listDeployments(_req: Request, res: Response): Promise<void> {
  const deployments = deploymentStore.list();
  res.json({ deployments });
}

/**
 * Returns one simulated deployment.
 *
 * @param req - Express request containing the deployment id in `req.params.id`.
 * @param res - Express response that receives `{ deployment }` or a 404 error.
 * @returns A promise that resolves after sending the deployment lookup result.
 */
export async function getDeployment(req: Request, res: Response): Promise<void> {
  const deployment = deploymentStore.findById(req.params.id);
  if (!deployment) {
    sendError(res, 404, 'Despliegue no encontrado');
    return;
  }

  res.json({ deployment });
}
