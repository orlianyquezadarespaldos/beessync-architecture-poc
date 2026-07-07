/**
 * @file DishIngredient model for dish-to-ingredient quantities.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface DishIngredientDocument extends mongoose.Document {
  min?: string;
  max?: string;
  fixed?: boolean;
  status?: boolean;
  dishId: mongoose.Types.ObjectId;
  ingredientId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const dishIngredientSchema = new Schema(
  {
    min: { type: String, trim: true },
    max: { type: String, trim: true },
    fixed: { type: Boolean, default: false },
    status: { type: Boolean, default: true },
    dish_id: { type: Schema.Types.ObjectId, ref: 'Dish', required: true, index: true, alias: 'dishId' },
    ingredient_id: { type: Schema.Types.ObjectId, ref: 'Ingredient', required: true, index: true, alias: 'ingredientId' },
  },
  { collection: 'dish_ingredient', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

export const DishIngredient = mongoose.model<DishIngredientDocument>('DishIngredient', dishIngredientSchema);
