import { Router } from 'express';

import { validate } from '@/middlewares/validate';
import {
  verifyMfaForLoginSchema,
  verifyMfaSchema,
} from '@/validators/mfa.validators';
import { authenticate } from '@/middlewares/authenticate';
import generateMFASetup from '@/controllers/mfa/generate-mfa-setup.controller';
import verifyMFASetup from '@/controllers/mfa/verify-mfa.controller';
import revokeMFASetup from '@/controllers/mfa/revoke-mfa.controller';
import verifyMFAForLogin from '@/controllers/mfa/mfa-login.controller';

const router = Router();

router.get('/setup', authenticate, generateMFASetup);
router.post(
  '/verify-mfa',
  validate(verifyMfaSchema),
  authenticate,
  verifyMFASetup,
);
router.put('/revoke-mfa', authenticate, revokeMFASetup);
router.post(
  '/verify/mfa-login',
  validate(verifyMfaForLoginSchema),
  verifyMFAForLogin,
);

export default router;
