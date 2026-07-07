/**
 * @file In-memory store for notification events.
 * @author Orliany Quezada
 */
import { randomUUID } from 'crypto';

export interface NotificationEventRecord {
  id: string;
  eventType: string;
  deploymentId: string;
  restaurantId: string;
  enterpriseId?: string;
  domain: string;
  status: string;
  phone?: string;
  smsStatus: 'DISABLED' | 'SKIPPED' | 'SENT' | 'FAILED';
  smsProvider?: string;
  smsMessage?: string;
  smsError?: string;
  occurredAt: Date;
  receivedAt: Date;
}

const events: NotificationEventRecord[] = [];

export const eventStore = {
  /**
   * Creates an event in process memory without writing MongoDB collections.
   *
   * @param input - Notification event payload enriched with SMS result data.
   * @returns The created in-memory event record.
   */
  create(input: Omit<NotificationEventRecord, 'id'>): NotificationEventRecord {
    const event = { id: randomUUID(), ...input };
    events.push(event);
    return event;
  },
  /**
   * Lists events ordered by newest receipt first.
   *
   * @returns In-memory notification events sorted by `receivedAt` descending.
   */
  list(): NotificationEventRecord[] {
    return [...events].sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime());
  },
  /**
   * Finds one event by id.
   *
   * @param id - Event identifier received from REST route parameters.
   * @returns The matching in-memory event or `null`.
   */
  findById(id: string): NotificationEventRecord | null {
    return events.find((event) => event.id === id) || null;
  },
  /**
   * Clears events, mainly for tests.
   *
   * @returns Nothing; it mutates the in-memory array.
   */
  clear(): void {
    events.splice(0, events.length);
  },
};
