/**
 * @file REST routes for simulated deployments.
 * @author Orliany Quezada
 */
import { Router } from 'express';
import { createDeployment, getDeployment, listDeployments } from '../controllers/deploymentController';

export const deploymentRoutes = Router();

deploymentRoutes.post('/', createDeployment);
deploymentRoutes.get('/', listDeployments);
deploymentRoutes.get('/:id', getDeployment);
