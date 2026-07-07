/**
 * @file HTTP entrypoint for get-url-apps.
 * @author Orliany Quezada
 */
import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { deploymentRoutes } from './routes/deploymentRoutes';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ service: 'get-url-apps', status: 'ok' });
});

app.use('/deployments', deploymentRoutes);

app.listen(env.port, () => {
  console.log(`get-url-apps listening on ${env.port}`);
});
