/**
 * @file HTTP API entrypoint for bk-beessync-subs.
 * @author Orliany Quezada
 */
import cors from 'cors';
import express from 'express';
import { connectDatabase } from './config/database';
import { env } from './config/env';
import { authRoutes } from './routes/authRoutes';
import { subscriptionRoutes } from './routes/subscriptionRoutes';

import mongoose from 'mongoose';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  const isHealthy = mongoose.connection.readyState === 1;
  if (!isHealthy) {
    res.status(500).json({ service: 'bk-beessync-subs', status: 'error', database: 'down' });
    return;
  }
  res.json({ service: 'bk-beessync-subs', status: 'ok', database: 'up' });
});

connectDatabase()
  .then(() => {
    app.use('/auth', authRoutes);
    app.use('/subscriptions', subscriptionRoutes);

    app.listen(env.port, () => {
      console.log(`bk-beessync-subs listening on ${env.port}`);
    });
  })
  .catch(error => {
    console.error('Failed to start service', error);
    process.exit(1);
  });
