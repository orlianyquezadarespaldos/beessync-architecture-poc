/**
 * @file Interfaces y validaciones del modulo Menu usando Zod.
 * @author Antigravity
 */
import { parseZod, z } from '../shared/validation';
import { menuDishInputSchema } from '../dishMenu/interface';

export const createMenuSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es requerido'),
  status: z.boolean().default(true),
  enterpriseId: z.string().trim().min(1, 'La empresa es requerida'),
  menuTypeId: z.string().trim().min(1, 'El tipo de menu es requerido'),
  subcategoryId: z.string().trim().min(1, 'La subcategoria es requerida'),
  categoryId: z.string().trim().min(1, 'La categoria es requerida'),
  dishes: z.array(menuDishInputSchema).optional(),
}).strict();

export const updateMenuSchema = createMenuSchema.partial().strict();

export type CreateMenuInput = z.infer<typeof createMenuSchema>;
export type UpdateMenuInput = z.infer<typeof updateMenuSchema>;

export interface CreateMenuArgs {
  input: unknown;
}

export interface UpdateMenuArgs {
  id: string;
  input: unknown;
}

export interface FindMenuArgs {
  id: string;
}

export interface ListMenusArgs {
  enterpriseId?: string;
  menuTypeId?: string;
  subcategoryId?: string;
  categoryId?: string;
}

export function validateCreateMenuInput(input: unknown): CreateMenuInput {
  return parseZod(createMenuSchema, input);
}

export function validateUpdateMenuInput(input: unknown): UpdateMenuInput {
  return parseZod(updateMenuSchema, input);
}
