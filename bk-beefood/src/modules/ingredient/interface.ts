/**
 * @file Interfaces y validaciones del modulo Ingredient usando Zod.
 * @author Antigravity
 */
import { parseZod, z } from '../shared/validation';

export const createIngredientSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es requerido'),
  enterpriseId: z.string().trim().min(1, 'La empresa es requerida'),
}).strict();

export const updateIngredientSchema = createIngredientSchema.partial().strict();

export type CreateIngredientInput = z.infer<typeof createIngredientSchema>;
export type UpdateIngredientInput = z.infer<typeof updateIngredientSchema>;

export interface CreateIngredientArgs {
  input: unknown;
}

export interface UpdateIngredientArgs {
  id: string;
  input: unknown;
}

export interface FindIngredientArgs {
  id: string;
}

export interface ListIngredientsArgs {
  enterpriseId?: string;
}

export function validateCreateIngredientInput(input: unknown): CreateIngredientInput {
  return parseZod(createIngredientSchema, input);
}

export function validateUpdateIngredientInput(input: unknown): UpdateIngredientInput {
  return parseZod(updateIngredientSchema, input);
}
