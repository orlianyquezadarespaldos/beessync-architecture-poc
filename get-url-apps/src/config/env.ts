/**
 * @file Environment configuration for get-url-apps.
 * @author Orliany Quezada
 */
import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3003),
  notificationsUrl: process.env.NOTIFICATIONS_URL || 'http://localhost:3004/events/deployment',
};
