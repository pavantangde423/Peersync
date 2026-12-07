import { Router } from 'express';
import {
  getMyConnections,
  respondToConnectionRequest,
  sendConnectionRequest
} from '../controllers/connectionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getMyConnections);
router.post('/request', sendConnectionRequest);
router.patch('/:id/respond', respondToConnectionRequest);

export default router;
