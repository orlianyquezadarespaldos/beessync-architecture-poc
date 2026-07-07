/**
 * @file HTTP and GraphQL entrypoint for bk-beefood.
 * @author Orliany Quezada
 */
import cors from 'cors';
import express from 'express';
import { connectDatabase } from './config/database';
import { env } from './config/env';
import { mountGraphql } from './graphql/apollo';
import { publicMenuRoutes } from './routes/publicMenuRoutes';

import mongoose from 'mongoose';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  const isHealthy = mongoose.connection.readyState === 1;
  if (!isHealthy) {
    res.status(500).json({ service: 'bk-beefood', status: 'error', database: 'down' });
    return;
  }
  res.json({ service: 'bk-beefood', status: 'ok', database: 'up' });
});

app.use('/public', publicMenuRoutes);

connectDatabase()
  .then(async () => {
    await mountGraphql(app);

    app.listen(env.port, () => {
      console.log(`bk-beefood listening on ${env.port}`);
    });
  })
  .catch(error => {
    console.error('Failed to start service', error);
    process.exit(1);
  });
