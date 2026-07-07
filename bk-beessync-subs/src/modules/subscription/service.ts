/**
 * @file Subscription module service.
 * @author Orliany Quezada
 */
import { User } from '../user/model';
import { createSubscriptionSchema, updateSubscriptionSchema } from './interface';
import { Subscription } from './model';

function activeQuery(extra: Record<string, unknown> = {}) {
  return { ...extra, deleted_at: { $exists: false } };
}

function optionalFilters(filters: Record<string, unknown>) {
  const aliases: Record<string, string> = { userId: 'user_id' };
  return Object.fromEntries(
    Object.entries(filters)
      .filter(([, value]) => value !== undefined && value !== null)
      .map(([key, value]) => [aliases[key] || key, value]),
  );
}

function toDates<T extends Record<string, unknown>>(payload: T): T {
  return Object.fromEntries(
    Object.entries(payload).map(([key, value]) => {
      if (['startDate', 'endDate', 'trialPeriodStart', 'trialPeriodEnd'].includes(key) && value) {
        return [key, new Date(String(value))];
      }
      return [key, value];
    }),
  ) as T;
}

export class SubscriptionServiceError extends Error {
  constructor(message: string, public readonly statusCode: number) {
    super(message);
    Object.setPrototypeOf(this, SubscriptionServiceError.prototype);
  }
}

export const subscriptionService = {
  /**
   * Finds an active subscription by id.
   *
   * @param id - Subscription identifier received from a REST route parameter.
   * @returns A query resolving to the subscription document or `null`.
   */
  findById: (id: string) => Subscription.findOne(activeQuery({ _id: id })),
  /**
   * Lists active subscriptions ordered by creation date.
   *
   * @param filters - Optional filters accepted by REST query parameters.
   * @returns A query resolving to matching active subscriptions.
   */
  list: (filters: { userId?: string }) => Subscription.find(activeQuery(optionalFilters(filters))).sort({ created_at: -1 }),
  /**
   * Creates a subscription after validating the referenced auth user.
   * Ensures the user does not already have an active subscription.
   *
   * @param input - Unknown REST body expected to match `createSubscriptionSchema`.
   * @returns The created subscription document.
   * @throws ZodError for invalid input or SubscriptionServiceError when the user does not exist or has an active subscription.
   */
  async create(input: unknown) {
    const data = toDates(createSubscriptionSchema.parse(input));
    const user = await User.findById(data.userId);
    if (!user) {
      throw new SubscriptionServiceError('Usuario no encontrado', 404);
    }

    const existingActive = await Subscription.findOne(activeQuery({
      user_id: data.userId,
      status: { $in: ['TRIAL', 'ACTIVE', 'PAUSED'] }
    })).exec();
    if (existingActive) {
      throw new SubscriptionServiceError('El usuario ya cuenta con una suscripcion activa', 409);
    }

    return Subscription.create(data);
  },
  /**
   * Ensures that a user has an active trial subscription.
   *
   * @param userId - Auth user identifier that owns the subscription.
   * @returns The existing active subscription or a newly created trial subscription.
   */
  async ensureTrialForUser(userId: string) {
    const existingSubscription = await Subscription.findOne(activeQuery({ user_id: userId })).exec();
    if (existingSubscription) {
      return existingSubscription;
    }

    const now = new Date();
    const trialEnd = new Date(now);
    trialEnd.setDate(trialEnd.getDate() + 14);

    return Subscription.create({
      startDate: now,
      endDate: trialEnd,
      status: 'TRIAL',
      trialPeriodStart: now,
      trialPeriodEnd: trialEnd,
      userId,
    });
  },
  /**
   * Updates an active subscription verifying valid state machine transition if status changes.
   *
   * @param id - Subscription identifier received from a REST route parameter.
   * @param input - Unknown REST body expected to match `updateSubscriptionSchema`.
   * @returns The updated subscription document.
   * @throws ZodError for invalid input or SubscriptionServiceError when transitions are invalid or not found.
   */
  async update(id: string, input: unknown) {
    const data = toDates(updateSubscriptionSchema.parse(input));
    const existing = await Subscription.findOne(activeQuery({ _id: id })).exec();
    if (!existing) {
      throw new SubscriptionServiceError('Suscripcion no encontrada', 404);
    }

    if (data.status && data.status !== existing.status) {
      const allowed: Record<string, string[]> = {
        TRIAL: ['ACTIVE', 'CANCELLED'],
        ACTIVE: ['PAUSED', 'CANCELLED', 'EXPIRED'],
        PAUSED: ['ACTIVE', 'CANCELLED'],
        CANCELLED: [],
        EXPIRED: [],
      };
      if (!allowed[existing.status].includes(data.status)) {
        throw new SubscriptionServiceError(`Transicion de estado invalida de ${existing.status} a ${data.status}`, 400);
      }
    }

    const subscription = await Subscription.findOneAndUpdate(activeQuery({ _id: id }), data, { new: true });
    if (!subscription) {
      throw new SubscriptionServiceError('Suscripcion no encontrada', 404);
    }
    return subscription;
  },
  /**
   * Soft-deletes an active subscription.
   *
   * @param id - Subscription identifier received from a REST route parameter.
   * @returns The soft-deleted subscription document.
   * @throws SubscriptionServiceError when the subscription does not exist.
   */
  async remove(id: string) {
    const subscription = await Subscription.findOneAndUpdate(activeQuery({ _id: id }), { deleted_at: new Date() }, { new: true });
    if (!subscription) {
      throw new SubscriptionServiceError('Suscripcion no encontrada', 404);
    }
    return subscription;
  },
};
