/**
 * @file Interfaces y validaciones del modulo User usando Zod.
 * @author Antigravity
 */
import { parseZod, z } from '../shared/validation';

export const createUserSchema = z.object({
  beessyncUserId: z.string().trim().optional(),
  firstName: z.string().trim().min(1, 'El nombre es requerido'),
  lastName: z.string().trim().optional(),
  email: z.string().trim().email('Formato de correo invalido'),
  password: z.string().trim().optional(),
  parentId: z.string().trim().optional(),
  roleId: z.string().trim().optional(),
  documentTypeId: z.string().trim().optional(),
}).strict();

export const updateUserSchema = createUserSchema.partial().strict();

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export interface CreateUserArgs {
  input: unknown;
}

export interface UpdateUserArgs {
  id: string;
  input: unknown;
}

export interface FindUserArgs {
  id: string;
}

export function validateCreateUserInput(input: unknown): CreateUserInput {
  return parseZod(createUserSchema, input);
}

export function validateUpdateUserInput(input: unknown): UpdateUserInput {
  return parseZod(updateUserSchema, input);
}
