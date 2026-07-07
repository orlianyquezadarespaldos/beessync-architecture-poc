/**
 * @file Environment configuration for bk-beefood.
 * @author Orliany Quezada
 */
import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3002),
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/bk_beefood',
  jwtSecret: process.env.JWT_SECRET || 'academic-demo-secret',
  publicMenuBaseUrl: process.env.PUBLIC_MENU_BASE_URL || `http://localhost:${process.env.PORT || 3002}/public/enterprises`,
};
