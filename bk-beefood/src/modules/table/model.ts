/**
 * @file Table model for enterprise restaurant tables.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface RestaurantTableDocument extends mongoose.Document {
  name: string;
  enterpriseId: mongoose.Types.ObjectId;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const tableSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    enterprise_id: { type: Schema.Types.ObjectId, ref: 'Enterprise', required: true, index: true, alias: 'enterpriseId' },
    deleted_at: { type: Date, alias: 'deletedAt' },
  },
  { collection: 'tables', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

export const RestaurantTable = mongoose.model<RestaurantTableDocument>('RestaurantTable', tableSchema);
