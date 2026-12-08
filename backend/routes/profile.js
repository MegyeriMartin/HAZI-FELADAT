import express from 'express';
import userController from '../controllers/userController.js';
import { authenticateToken } from '../middleware/authJWT.js';

const router = express.Router();

router.get('/profil', authenticateToken, userController.getProfile);

export default router;
