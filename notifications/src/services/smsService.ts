/**
 * @file Twilio SMS sender for notification events.
 * @author Orliany Quezada
 */
import twilio from 'twilio';
import { env } from '../config/env';

export interface SmsResult {
  status: 'DISABLED' | 'SKIPPED' | 'SENT' | 'FAILED';
  provider?: string;
  message?: string;
  error?: string;
}

/**
 * Builds a deployment SMS body for the recipient.
 *
 * @param domain - Domain or URL associated with the simulated deployment.
 * @param status - Deployment status included in the notification event.
 * @returns A Spanish SMS message describing the deployment result.
 */
export function buildDeploymentSms(domain: string, status: string): string {
  if (status === 'COMPLETED') {
    return `El despliegue de tu aplicacion ${domain} finalizo correctamente.`;
  }

  if (status === 'FAILED') {
    return `El despliegue de tu aplicacion ${domain} fallo. Revisa el estado del proceso.`;
  }

  return `El despliegue de tu aplicacion ${domain} cambio a estado ${status}.`;
}

/**
 * Sends an SMS through Twilio when SMS notifications are enabled.
 *
 * @param to - Destination phone number; when absent the send is skipped.
 * @param body - SMS text generated from the deployment event.
 * @returns A structured result describing whether SMS was disabled, skipped, sent or failed.
 */
export async function sendSms(to: string | undefined, body: string): Promise<SmsResult> {
  if (!env.smsEnabled) {
    return { status: 'DISABLED', provider: env.smsProvider, message: body };
  }

  if (!to) {
    return { status: 'SKIPPED', provider: env.smsProvider, message: body, error: 'Falta el telefono del destinatario' };
  }

  if (!env.twilioAccountSid || !env.twilioAuthToken || !env.twilioFromPhone) {
    return { status: 'FAILED', provider: env.smsProvider, message: body, error: 'La configuracion de Twilio esta incompleta' };
  }

  try {
    const client = twilio(env.twilioAccountSid, env.twilioAuthToken);
    await client.messages.create({
      from: env.twilioFromPhone,
      to,
      body,
    });

    return { status: 'SENT', provider: env.smsProvider, message: body };
  } catch (error) {
    return {
      status: 'FAILED',
      provider: env.smsProvider,
      message: body,
      error: error instanceof Error ? error.message : 'Unknown SMS error',
    };
  }
}
