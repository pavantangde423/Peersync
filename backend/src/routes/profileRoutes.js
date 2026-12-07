import { Router } from 'express';
import { getMyProfile, upsertMyProfile } from '../controllers/profileController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/me', getMyProfile);
router.put('/me', upsertMyProfile);

export default router;
