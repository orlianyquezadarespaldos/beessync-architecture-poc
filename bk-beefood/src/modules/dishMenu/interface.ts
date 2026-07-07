/**
 * @file Interfaces y validaciones internas del modulo DishMenu usando Zod.
 * @author Antigravity
 */
import { parseZod, z } from '../shared/validation';

export const menuDishInputSchema = z.object({
  dishId: z.string().trim().min(1, 'El plato es requerido'),
}).strict();

export const createDishMenuSchema = menuDishInputSchema.extend({
  menuId: z.string().trim().min(1, 'El menu es requerido'),
}).strict();

export type MenuDishInput = z.infer<typeof menuDishInputSchema>;
export type CreateDishMenuInput = z.infer<typeof createDishMenuSchema>;

export interface ListDishMenusArgs {
  menuId?: string;
  dishId?: string;
}

export function validateMenuDishInput(input: unknown): MenuDishInput {
  return parseZod(menuDishInputSchema, input);
}

export function validateCreateDishMenuInput(input: unknown): CreateDishMenuInput {
  return parseZod(createDishMenuSchema, input);
}
