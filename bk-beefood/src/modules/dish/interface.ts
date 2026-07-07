/**
 * @file Interfaces y validaciones del modulo Dish usando Zod.
 * @author Antigravity
 */
import { parseZod, z } from '../shared/validation';
import { dishIngredientInputSchema } from '../dishIngredient/interface';

export const createDishSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es requerido'),
  rate: z.string().trim().optional(),
  prepTime: z.string().trim().optional(),
  price: z.string().trim().optional(),
  image: z.string().trim().optional(),
  description: z.string().trim().optional(),
  suggested: z.boolean().default(false),
  enterpriseId: z.string().trim().min(1, 'La empresa es requerida'),
  ingredients: z.array(dishIngredientInputSchema).optional(),
}).strict();

export const updateDishSchema = createDishSchema.partial().strict();

export type CreateDishInput = z.infer<typeof createDishSchema>;
export type UpdateDishInput = z.infer<typeof updateDishSchema>;

export interface CreateDishArgs {
  input: unknown;
}

export interface UpdateDishArgs {
  id: string;
  input: unknown;
}

export interface FindDishArgs {
  id: string;
}

export interface ListDishesArgs {
  enterpriseId?: string;
}

export function validateCreateDishInput(input: unknown): CreateDishInput {
  return parseZod(createDishSchema, input);
}

export function validateUpdateDishInput(input: unknown): UpdateDishInput {
  return parseZod(updateDishSchema, input);
}
