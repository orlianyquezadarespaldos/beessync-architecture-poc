/**
 * @file Interfaces y validaciones del modulo Address usando Zod.
 * @author Antigravity
 */
import { parseZod, z } from '../shared/validation';

export const createAddressSchema = z.object({
  address: z.string().trim().optional(),
  zipCode: z.string().trim().optional(),
  departmentId: z.string().trim().optional(),
  municipalityId: z.string().trim().optional(),
}).strict();

export const updateAddressSchema = createAddressSchema.partial().strict();

export type CreateAddressInput = z.infer<typeof createAddressSchema>;
export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;

export interface CreateAddressArgs {
  input: unknown;
}

export interface UpdateAddressArgs {
  id: string;
  input: unknown;
}

export interface FindAddressArgs {
  id: string;
}

export interface ListAddressesArgs {
  departmentId?: string;
  municipalityId?: string;
}

export function validateCreateAddressInput(input: unknown): CreateAddressInput {
  return parseZod(createAddressSchema, input);
}

export function validateUpdateAddressInput(input: unknown): UpdateAddressInput {
  return parseZod(updateAddressSchema, input);
}
