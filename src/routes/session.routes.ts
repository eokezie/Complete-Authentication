import { Router } from 'express';

import { authenticate } from '@/middlewares/authenticate';
import getAllUserSession from '@/controllers/session/get-user-sessions.controller';
import getSingleSession from '@/controllers/session/get-single-session.controller';
import deleteSession from '@/controllers/session/delete-session.controller';

const router = Router();

router.get('/all', authenticate, getAllUserSession);
router.get('/', authenticate, getSingleSession);
router.delete('/:sessionId', authenticate, deleteSession);

export default router;
