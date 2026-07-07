/**
 * @file Interfaces y validaciones internas del modulo DishIngredient usando Zod.
 * @author Antigravity
 */
import { parseZod, z } from '../shared/validation';

export const dishIngredientInputSchema = z.object({
  ingredientId: z.string().trim().min(1, 'El ingrediente es requerido'),
  min: z.string().trim().optional(),
  max: z.string().trim().optional(),
  fixed: z.boolean().default(false),
  status: z.boolean().default(true),
}).strict();

export const createDishIngredientSchema = dishIngredientInputSchema.extend({
  dishId: z.string().trim().min(1, 'El plato es requerido'),
}).strict();

export type DishIngredientInput = z.infer<typeof dishIngredientInputSchema>;
export type CreateDishIngredientInput = z.infer<typeof createDishIngredientSchema>;

export interface ListDishIngredientsArgs {
  dishId?: string;
  ingredientId?: string;
}

export function validateDishIngredientInput(input: unknown): DishIngredientInput {
  return parseZod(dishIngredientInputSchema, input);
}

export function validateCreateDishIngredientInput(input: unknown): CreateDishIngredientInput {
  return parseZod(createDishIngredientSchema, input);
}
