/**
 * @file Environment configuration for bk-beessync-subs.
 * @author Orliany Quezada
 */
import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3001),
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/bk_beessync_subs',
  jwtSecret: process.env.JWT_SECRET || 'academic-demo-secret',
};
