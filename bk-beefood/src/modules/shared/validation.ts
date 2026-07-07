/**
 * @file Validaciones compartidas con Zod para Beefood.
 * @author Antigravity
 */
import { z } from 'zod';
import { ValidationError } from './errors';

export function parseZod<T>(schema: z.Schema<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    const issues = result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join(', ');
    throw new ValidationError(`Datos invalidos: ${issues}`, {
      details: result.error.format(),
    });
  }
  return result.data;
}

export { z };
