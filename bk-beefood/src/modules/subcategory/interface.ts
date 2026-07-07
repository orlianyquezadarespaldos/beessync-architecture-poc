/**
 * @file Interfaces y validaciones del modulo Subcategory usando Zod.
 * @author Antigravity
 */
import { parseZod, z } from '../shared/validation';

export const createSubcategorySchema = z.object({
  name: z.string().trim().min(1, 'El nombre es requerido'),
  categoryId: z.string().trim().min(1, 'La categoria es requerida'),
}).strict();

export const updateSubcategorySchema = createSubcategorySchema.partial().strict();

export type CreateSubcategoryInput = z.infer<typeof createSubcategorySchema>;
export type UpdateSubcategoryInput = z.infer<typeof updateSubcategorySchema>;

export interface CreateSubcategoryArgs {
  input: unknown;
}

export interface UpdateSubcategoryArgs {
  id: string;
  input: unknown;
}

export interface FindSubcategoryArgs {
  id: string;
}

export interface ListSubcategoriesArgs {
  categoryId?: string;
}

export function validateCreateSubcategoryInput(input: unknown): CreateSubcategoryInput {
  return parseZod(createSubcategorySchema, input);
}

export function validateUpdateSubcategoryInput(input: unknown): UpdateSubcategoryInput {
  return parseZod(updateSubcategorySchema, input);
}
