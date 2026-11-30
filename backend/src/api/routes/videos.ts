import { Router } from 'express';
import { videoController } from '../controllers/videoController';

import { requireAdmin } from '../middlewares/adminAuth';

const router = Router();

// GET /api/videos - Fetch all videos for history
router.get('/', videoController.getAllVideos);
router.delete('/all', requireAdmin, videoController.deleteAllVideos);

export default router;
