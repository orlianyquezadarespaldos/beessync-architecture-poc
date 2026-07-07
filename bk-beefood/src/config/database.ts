/**
 * @file MongoDB connection for bk-beefood.
 * @author Orliany Quezada
 */
import mongoose from 'mongoose';
import { env } from './env';

/**
 * Opens the MongoDB connection used by the Beefood GraphQL service.
 *
 * @returns A promise that resolves when Mongoose is connected and rejects when the configured URI is unreachable.
 */
export async function connectDatabase(): Promise<void> {
  await mongoose.connect(env.mongoUri);
  console.log('MongoDB connected');
}
