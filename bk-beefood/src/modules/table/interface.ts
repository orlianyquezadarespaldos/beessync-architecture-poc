/**
 * @file Interfaces y validaciones del modulo Table usando Zod.
 * @author Antigravity
 */
import { parseZod, z } from '../shared/validation';

export const createTableSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es requerido'),
  enterpriseId: z.string().trim().min(1, 'La empresa es requerida'),
}).strict();

export const updateTableSchema = createTableSchema.partial().strict();

export const tableQrSchema = z.object({
  tableId: z.string().trim().min(1, 'El tableId es requerido'),
}).strict();

export type CreateTableInput = z.infer<typeof createTableSchema>;
export type UpdateTableInput = z.infer<typeof updateTableSchema>;
export type TableQrInput = z.infer<typeof tableQrSchema>;

export interface CreateTableArgs {
  input: unknown;
}

export interface UpdateTableArgs {
  id: string;
  input: unknown;
}

export interface TableQrArgs {
  input: unknown;
}

export interface FindTableArgs {
  id: string;
}

export interface ListTablesArgs {
  enterpriseId?: string;
}

export function validateCreateTableInput(input: unknown): CreateTableInput {
  return parseZod(createTableSchema, input);
}

export function validateTableQrInput(input: unknown): TableQrInput {
  return parseZod(tableQrSchema, input);
}

export function validateUpdateTableInput(input: unknown): UpdateTableInput {
  return parseZod(updateTableSchema, input);
}
