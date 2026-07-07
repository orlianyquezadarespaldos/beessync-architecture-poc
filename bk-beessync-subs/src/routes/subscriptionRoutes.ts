/**
 * @file REST routes for subscriptions.
 * @author Orliany Quezada
 */
import { Router } from 'express';
import {
  createSubscription,
  deleteSubscription,
  getSubscription,
  listSubscriptions,
  updateSubscription,
} from '../controllers/subscriptionController';
import { requireAuth } from '../middlewares/authMiddleware';

export const subscriptionRoutes = Router();

subscriptionRoutes.use(requireAuth);
subscriptionRoutes.post('/', createSubscription);
subscriptionRoutes.get('/', listSubscriptions);
subscriptionRoutes.get('/:id', getSubscription);
subscriptionRoutes.patch('/:id', updateSubscription);
subscriptionRoutes.delete('/:id', deleteSubscription);
