/**
 * @file Dish model for enterprise food items.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface DishDocument extends mongoose.Document {
  name: string;
  rate?: string;
  prepTime?: string;
  price?: string;
  image?: string;
  description?: string;
  suggested?: boolean;
  deletedAt?: Date;
  enterpriseId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const dishSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    rate: { type: String, trim: true },
    prep_time: { type: String, trim: true, alias: 'prepTime' },
    price: { type: String, trim: true },
    image: { type: String, trim: true },
    description: { type: String, trim: true },
    suggested: { type: Boolean, default: false },
    deleted_at: { type: Date, alias: 'deletedAt' },
    enterprise_id: { type: Schema.Types.ObjectId, ref: 'Enterprise', required: true, index: true, alias: 'enterpriseId' },
  },
  { collection: 'dishes', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

dishSchema.index({ enterprise_id: 1, name: 1 }, { unique: true });

export const Dish = mongoose.model<DishDocument>('Dish', dishSchema);
