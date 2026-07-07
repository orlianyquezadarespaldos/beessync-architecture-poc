/**
 * @file Interfaces y validaciones del modulo Enterprise usando Zod.
 * @author Antigravity
 */
import { parseZod, z } from '../shared/validation';

export const createEnterpriseSchema = z.object({
  documentNumber: z.string().trim().optional(),
  banner: z.string().trim().optional(),
  email: z.string().trim().email('Formato de correo de empresa invalido').optional().or(z.literal('')),
  logo: z.string().trim().optional(),
  name: z.string().trim().min(1, 'El nombre es requerido'),
  phone: z.string().trim().optional(),
  slogan: z.string().trim().optional(),
  status: z.boolean().default(true),
  addressId: z.string().trim().min(1, 'La direccion es requerida'),
  templateId: z.string().trim().min(1, 'La plantilla es requerida'),
  userId: z.string().trim().min(1, 'El usuario es requerido'),
}).strict();

export const updateEnterpriseSchema = createEnterpriseSchema.partial().strict();

export type CreateEnterpriseInput = z.infer<typeof createEnterpriseSchema>;
export type UpdateEnterpriseInput = z.infer<typeof updateEnterpriseSchema>;

export interface CreateEnterpriseArgs {
  input: unknown;
}

export interface UpdateEnterpriseArgs {
  id: string;
  input: unknown;
}

export interface FindEnterpriseArgs {
  id: string;
}

export function validateCreateEnterpriseInput(input: unknown): CreateEnterpriseInput {
  return parseZod(createEnterpriseSchema, input);
}

export function validateUpdateEnterpriseInput(input: unknown): UpdateEnterpriseInput {
  return parseZod(updateEnterpriseSchema, input);
}
