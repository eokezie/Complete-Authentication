import { Router } from 'express';

const router = Router();

import authRoutes from '@/routes/auth.routes';
import mfaRoutes from '@/routes/mfa.routes';
import sessionRoutes from '@/routes/session.routes';

router.get('/', (_req, res) => {
  res.status(200).json({
    message: 'API is live',
    status: 'ok',
    version: '1.0.0',
    docs: 'https://docs.complete-auth.app',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/mfa', mfaRoutes);
router.use('/sessions', sessionRoutes);

export default router;
