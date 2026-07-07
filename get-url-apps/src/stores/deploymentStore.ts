/**
 * @file In-memory store for simulated deployments.
 * @author Orliany Quezada
 */
import { randomUUID } from 'crypto';

export type DeploymentStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
export type NotificationStatus = 'PENDING' | 'SENT' | 'FAILED';

export interface DeploymentRecord {
  id: string;
  restaurantId: string;
  domain: string;
  template: 'basic' | 'modern' | 'premium';
  status: DeploymentStatus;
  notificationStatus: NotificationStatus;
  eventDeliveryError?: string;
  createdAt: Date;
  updatedAt: Date;
}

const deployments: DeploymentRecord[] = [];

export const deploymentStore = {
  /**
   * Finds one deployment by domain.
   *
   * @param domain - Normalized deployment domain.
   * @returns The matching in-memory deployment or `null`.
   */
  findByDomain(domain: string): DeploymentRecord | null {
    return deployments.find((deployment) => deployment.domain === domain) || null;
  },
  /**
   * Creates a deployment in process memory without writing MongoDB collections.
   *
   * @param input - Deployment fields validated by the REST controller.
   * @returns The created in-memory deployment record.
   */
  create(input: Pick<DeploymentRecord, 'restaurantId' | 'domain' | 'template' | 'status' | 'notificationStatus'>): DeploymentRecord {
    const now = new Date();
    const deployment = {
      id: randomUUID(),
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    deployments.push(deployment);
    return deployment;
  },
  /**
   * Updates status fields on an in-memory deployment.
   *
   * @param deployment - Existing in-memory deployment record.
   * @param patch - Partial status update.
   * @returns The updated deployment record.
   */
  update(deployment: DeploymentRecord, patch: Partial<DeploymentRecord>): DeploymentRecord {
    Object.assign(deployment, patch, { updatedAt: new Date() });
    return deployment;
  },
  /**
   * Lists deployments ordered by newest first.
   *
   * @returns In-memory deployments sorted by creation date descending.
   */
  list(): DeploymentRecord[] {
    return [...deployments].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  },
  /**
   * Finds one deployment by id.
   *
   * @param id - Deployment identifier received from REST route parameters.
   * @returns The matching in-memory deployment or `null`.
   */
  findById(id: string): DeploymentRecord | null {
    return deployments.find((deployment) => deployment.id === id) || null;
  },
  /**
   * Clears deployments, mainly for tests.
   *
   * @returns Nothing; it mutates the in-memory array.
   */
  clear(): void {
    deployments.splice(0, deployments.length);
  },
};
