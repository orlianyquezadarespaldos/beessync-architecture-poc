/**
 * @file HTTP entrypoint for notifications.
 * @author Orliany Quezada
 */
import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { eventRoutes } from './routes/eventRoutes';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ service: 'notifications', status: 'ok' });
});

app.use('/events', eventRoutes);

app.listen(env.port, () => {
  console.log(`notifications listening on ${env.port}`);
});
