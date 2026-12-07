import { Router } from 'express';
import {
  getConversations,
  getMessagesWithPartner,
  sendMessageToPartner
} from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/conversations', getConversations);
router.get('/messages/:partnerId', getMessagesWithPartner);
router.post('/messages/:partnerId', sendMessageToPartner);

export default router;
