/**
 * @file Interfaces y validaciones del modulo Domain usando Zod.
 * @author Antigravity
 */
import { parseZod, z } from '../shared/validation';

export const createDomainSchema = z.object({
  link: z.string().trim().optional(),
  dns: z.string().trim().optional(),
  status: z.string().trim().optional(),
  enterpriseId: z.string().trim().min(1, 'La empresa es requerida'),
}).strict();

export const updateDomainSchema = createDomainSchema.partial().strict();

export type CreateDomainInput = z.infer<typeof createDomainSchema>;
export type UpdateDomainInput = z.infer<typeof updateDomainSchema>;

export interface CreateDomainArgs {
  input: unknown;
}

export interface UpdateDomainArgs {
  id: string;
  input: unknown;
}

export interface FindDomainArgs {
  id: string;
}

export function validateCreateDomainInput(input: unknown): CreateDomainInput {
  return parseZod(createDomainSchema, input);
}

export function validateUpdateDomainInput(input: unknown): UpdateDomainInput {
  return parseZod(updateDomainSchema, input);
}
