/**
 * @file Environment configuration for notifications.
 * @author Orliany Quezada
 */
import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3004),
  smsEnabled: process.env.NOTIFICATIONS_SMS_ENABLED === 'true',
  smsProvider: process.env.NOTIFICATIONS_SMS_PROVIDER || 'twilio',
  twilioAccountSid: process.env.TWILIO_ACCOUNT_SID || '',
  twilioAuthToken: process.env.TWILIO_AUTH_TOKEN || '',
  twilioFromPhone: process.env.TWILIO_FROM_PHONE || '',
  testPhone: process.env.NOTIFICATIONS_TEST_PHONE || '',
};
