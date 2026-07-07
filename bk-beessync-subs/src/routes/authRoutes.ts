/**
 * @file REST routes for authentication.
 * @author Orliany Quezada
 */
import { Router } from 'express';
import { login, me, register } from '../controllers/authController';
import { requireAuth } from '../middlewares/authMiddleware';

export const authRoutes = Router();

authRoutes.post('/register', register);
authRoutes.post('/login', login);
authRoutes.get('/me', requireAuth, me);
