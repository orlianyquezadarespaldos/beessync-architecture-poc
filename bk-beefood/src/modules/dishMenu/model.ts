/**
 * @file DishMenu model for dish-to-menu relations.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface DishMenuDocument extends mongoose.Document {
  menuId: mongoose.Types.ObjectId;
  dishId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const dishMenuSchema = new Schema(
  {
    menu_id: { type: Schema.Types.ObjectId, ref: 'Menu', required: true, index: true, alias: 'menuId' },
    dish_id: { type: Schema.Types.ObjectId, ref: 'Dish', required: true, index: true, alias: 'dishId' },
  },
  { collection: 'dish_menu', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

dishMenuSchema.index({ menu_id: 1, dish_id: 1 }, { unique: true });

export const DishMenu = mongoose.model<DishMenuDocument>('DishMenu', dishMenuSchema);
