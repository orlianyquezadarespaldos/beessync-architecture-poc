/**
 * @file Subcategory model for category subdivisions.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface SubcategoryDocument extends mongoose.Document {
  name: string;
  categoryId: mongoose.Types.ObjectId;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const subcategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    category_id: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true, alias: 'categoryId' },
    deleted_at: { type: Date, alias: 'deletedAt' },
  },
  { collection: 'subcategories', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

export const Subcategory = mongoose.model<SubcategoryDocument>('Subcategory', subcategorySchema);
