/**
 * @file Menu model for enterprise menus.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface MenuDocument extends mongoose.Document {
  name: string;
  status: boolean;
  deletedAt?: Date;
  enterpriseId: mongoose.Types.ObjectId;
  menuTypeId: mongoose.Types.ObjectId;
  subcategoryId: mongoose.Types.ObjectId;
  categoryId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const menuSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    status: { type: Boolean, default: true },
    deleted_at: { type: Date, alias: 'deletedAt' },
    enterprise_id: { type: Schema.Types.ObjectId, ref: 'Enterprise', required: true, index: true, alias: 'enterpriseId' },
    menu_type_id: { type: Schema.Types.ObjectId, ref: 'MenuType', required: true, index: true, alias: 'menuTypeId' },
    subcategory_id: { type: Schema.Types.ObjectId, ref: 'Subcategory', required: true, index: true, alias: 'subcategoryId' },
    category_id: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true, alias: 'categoryId' },
  },
  { collection: 'menus', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

export const Menu = mongoose.model<MenuDocument>('Menu', menuSchema);
