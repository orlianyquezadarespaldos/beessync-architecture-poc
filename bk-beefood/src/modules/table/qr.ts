/**
 * @file Table QR helpers.
 * @author Orliany Quezada
 */
import { env } from '../../config/env';

/**
 * Builds the public menu URL opened when a table QR code is scanned.
 *
 * @param enterpriseId - Enterprise identifier that owns the menu to render.
 * @param tableId - Table identifier included as context in the public menu URL.
 * @returns Absolute URL for the public enterprise menu.
 */
export function buildMenuUrl(enterpriseId: string, tableId: string): string {
  const baseUrl = env.publicMenuBaseUrl.replace(/\/$/, '');
  return `${baseUrl}/${enterpriseId}/menu?tableId=${encodeURIComponent(tableId)}`;
}

/**
 * Builds a QR image URL that encodes the public menu URL.
 *
 * @param menuUrl - Public menu URL that the QR code must open.
 * @returns QR image URL ready to render in a browser, client app or Postman response preview.
 */
export function buildQrCodeUrl(menuUrl: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(menuUrl)}`;
}
