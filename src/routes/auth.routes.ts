import { Router } from 'express';

import { authenticate } from '@/middlewares/authenticate';
import { validate } from '@/middlewares/validate';
import {
  emailSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verificationEmailSchema,
} from '@/validators/auth.validators';
import loginUser from '@/controllers/auth/login.controller';
import registerUser from '@/controllers/auth/register.controller';
import logOut from '@/controllers/auth/logout.controller';
import refreshUserToken from '@/controllers/auth/refresh-token.controller';
import emailVerification from '@/controllers/auth/email-verification.controller';
import forgotPassword from '@/controllers/auth/forgot-password.controller';
import passwordReset from '@/controllers/auth/password-reset.controller';

const router = Router();

router.post('/register', validate(registerSchema), registerUser);
router.post('/login', validate(loginSchema), loginUser);
router.post(
  '/verify-email',
  validate(verificationEmailSchema),
  emailVerification,
);
router.post('/password/forgot', forgotPassword);
router.post('/password/reset', validate(resetPasswordSchema), passwordReset);
router.post('/refresh-token', refreshUserToken);
router.post('/logout', authenticate, logOut);

export default router;
