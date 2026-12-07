import { Router } from 'express';
import { getMatches } from '../controllers/matchingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);
router.get('/', getMatches);

export default router;
