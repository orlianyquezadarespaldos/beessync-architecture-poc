/**
 * @file User module validation schemas.
 * @author Orliany Quezada
 */
import { z } from 'zod';

export const userIdSchema = z.object({
  id: z.string().min(1),
}).strict();
