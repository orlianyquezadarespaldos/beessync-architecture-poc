/**
 * @file Subscription module validation schemas.
 * @author Orliany Quezada
 */
import { z } from 'zod';

const dateLikeSchema = z.string().datetime().or(z.string().min(1));

export const createSubscriptionSchema = z.object({
  startDate: dateLikeSchema.optional(),
  endDate: dateLikeSchema.optional(),
  status: z.enum(['TRIAL', 'ACTIVE', 'PAUSED', 'CANCELLED', 'EXPIRED']).default('TRIAL'),
  trialPeriodStart: dateLikeSchema.optional(),
  trialPeriodEnd: dateLikeSchema.optional(),
  userId: z.string().min(1),
}).strict();

export const updateSubscriptionSchema = createSubscriptionSchema.partial().omit({ userId: true }).strict();
