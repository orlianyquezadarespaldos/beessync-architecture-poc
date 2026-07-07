/**
 * @file MenuType model for grouping menus.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface MenuTypeDocument extends mongoose.Document {
  name: string;
  status?: boolean;
  enterpriseId: mongoose.Types.ObjectId;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const menuTypeSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    status: { type: Boolean, default: true },
    enterprise_id: { type: Schema.Types.ObjectId, ref: 'Enterprise', required: true, index: true, alias: 'enterpriseId' },
    deleted_at: { type: Date, alias: 'deletedAt' },
  },
  { collection: 'menu_types', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

export const MenuType = mongoose.model<MenuTypeDocument>('MenuType', menuTypeSchema);
