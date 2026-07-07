/**
 * @file Category model for enterprise dish grouping.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface CategoryDocument extends mongoose.Document {
  name: string;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    deleted_at: { type: Date, alias: 'deletedAt' },
  },
  { collection: 'categories', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

export const Category = mongoose.model<CategoryDocument>('Category', categorySchema);
