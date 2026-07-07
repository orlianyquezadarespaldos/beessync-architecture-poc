/**
 * @file Subscription model for the subscription service.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export type SubscriptionStatus = 'TRIAL' | 'ACTIVE' | 'PAUSED' | 'CANCELLED' | 'EXPIRED';

export interface SubscriptionDocument extends mongoose.Document {
  startDate?: Date;
  endDate?: Date;
  status: SubscriptionStatus;
  trialPeriodStart?: Date;
  trialPeriodEnd?: Date;
  userId: mongoose.Types.ObjectId;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema(
  {
    start_date: { type: Date, alias: 'startDate' },
    end_date: { type: Date, alias: 'endDate' },
    status: {
      type: String,
      enum: ['TRIAL', 'ACTIVE', 'PAUSED', 'CANCELLED', 'EXPIRED'],
      default: 'TRIAL',
      index: true,
    },
    trial_period_start: { type: Date, alias: 'trialPeriodStart' },
    trial_period_end: { type: Date, alias: 'trialPeriodEnd' },
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true, alias: 'userId' },
    deleted_at: { type: Date, alias: 'deletedAt' },
  },
  { collection: 'subscriptions', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

export const Subscription = mongoose.model<SubscriptionDocument>('Subscription', subscriptionSchema);
