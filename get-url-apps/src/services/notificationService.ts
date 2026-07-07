/**
 * @file Notification event client for deployment events.
 * @author Orliany Quezada
 */
import axios from 'axios';
import { env } from '../config/env';
import { DeploymentRecord } from '../stores/deploymentStore';

/**
 * Sends a deployment completion event to notifications.
 *
 * @param deployment - In-memory deployment record whose status and identifiers become the event payload.
 * @returns A promise that resolves when the notifications service accepts the HTTP event.
 * @throws AxiosError when the notifications service is unavailable or rejects the request.
 */
export async function sendDeploymentCompletedEvent(deployment: DeploymentRecord): Promise<void> {
  await axios.post(env.notificationsUrl, {
    eventType: 'DEPLOYMENT_STATUS_CHANGED',
    deploymentId: deployment.id,
    restaurantId: deployment.restaurantId,
    domain: deployment.domain,
    status: deployment.status,
    occurredAt: new Date().toISOString(),
  });
}
