/**
 * @file Interfaces y validaciones del modulo MenuType usando Zod.
 * @author Antigravity
 */
import { parseZod, z } from '../shared/validation';

export const createMenuTypeSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es requerido'),
  status: z.boolean().default(true),
  enterpriseId: z.string().trim().min(1, 'La empresa es requerida'),
}).strict();

export type CreateMenuTypeInput = z.infer<typeof createMenuTypeSchema>;

export interface CreateMenuTypeArgs {
  input: unknown;
}

export interface FindMenuTypeArgs {
  id: string;
}

export interface ListMenuTypesArgs {
  enterpriseId?: string;
}

export function validateCreateMenuTypeInput(input: unknown): CreateMenuTypeInput {
  return parseZod(createMenuTypeSchema, input);
}
