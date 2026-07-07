/**
 * @file REST routes for notification events.
 * @author Orliany Quezada
 */
import { Router } from 'express';
import { getEvent, listEvents, receiveDeploymentEvent } from '../controllers/eventController';

export const eventRoutes = Router();

eventRoutes.post('/deployment', receiveDeploymentEvent);
eventRoutes.get('/', listEvents);
eventRoutes.get('/:id', getEvent);
