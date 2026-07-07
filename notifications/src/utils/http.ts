/**
 * @file HTTP response helpers for notifications.
 * @author Orliany Quezada
 */
import { Response } from 'express';

function defaultCode(status: number): string {
  const codes: Record<number, string> = {
    400: 'VALIDATION_ERROR',
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'CONFLICT',
  };

  return codes[status] || 'INTERNAL_ERROR';
}

/**
 * Sends a normalized error response.
 *
 * @param res - Express response where the HTTP status and JSON payload are written.
 * @param status - HTTP status code to return.
 * @param message - Mensaje en español enviado dentro de `{ error: { code, message, details } }`.
 * @returns Nothing; the function completes the HTTP response.
 */
export function sendError(res: Response, status: number, message: string, code = defaultCode(status), details: Record<string, unknown> = {}): void {
  res.status(status).json({ error: { code, message, details } });
}
