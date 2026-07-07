/**
 * @file Interfaces y validaciones del modulo Category usando Zod.
 * @author Antigravity
 */
import { parseZod, z } from '../shared/validation';

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, 'El nombre es requerido'),
}).strict();

export const updateCategorySchema = createCategorySchema.partial().strict();

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

export interface CreateCategoryArgs {
  input: unknown;
}

export interface UpdateCategoryArgs {
  id: string;
  input: unknown;
}

export interface FindCategoryArgs {
  id: string;
}

export function validateCreateCategoryInput(input: unknown): CreateCategoryInput {
  return parseZod(createCategorySchema, input);
}

export function validateUpdateCategoryInput(input: unknown): UpdateCategoryInput {
  return parseZod(updateCategorySchema, input);
}
