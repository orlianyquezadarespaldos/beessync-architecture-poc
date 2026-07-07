/**
 * @file Ingredient model for enterprise ingredient catalogs.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface IngredientDocument extends mongoose.Document {
  name: string;
  deletedAt?: Date;
  enterpriseId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ingredientSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    deleted_at: { type: Date, alias: 'deletedAt' },
    enterprise_id: { type: Schema.Types.ObjectId, ref: 'Enterprise', required: true, index: true, alias: 'enterpriseId' },
  },
  { collection: 'ingredients', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

export const Ingredient = mongoose.model<IngredientDocument>('Ingredient', ingredientSchema);
