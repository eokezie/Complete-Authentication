import { NextFunction, Request, Response } from 'express';
import speakeasy from 'speakeasy';

import { httpStatus } from '@/libs/http-status';
import { errorResponse, successResponse } from '@/helpers/http-responses';
import { logger } from '@/libs/logger';
import { createToken, findUser } from '@/services/auth/index.service';
import { createSession } from '@/services/session.service';
import { generateAccessToken, generateRefreshToken } from '@/libs/jwt';
import config from '@/config';

const verifyMFAForLogin = async (
  req: Request<{}, {}, { email: string; code: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const { email, code } = req.body;
  const userAgent = req.headers['user-agent'];

  try {
    const user = await findUser(email);

    if (!user) {
      res.status(httpStatus.BAD_REQUEST).json(errorResponse('User not found!'));

      return;
    }
    if (
      !user.userPreferences.enable2FA &&
      !user.userPreferences.twoFactorSecret
    ) {
      res
        .status(httpStatus.BAD_REQUEST)
        .json(errorResponse('MFA is not enabled!'));

      return;
    }

    const isValid = speakeasy.totp.verify({
      secret: user.userPreferences.twoFactorSecret!,
      encoding: 'base32',
      token: code,
    });

    if (!isValid) {
      res
        .status(httpStatus.BAD_REQUEST)
        .json(errorResponse('Invalid MFA code. Please try again!'));

      return;
    }

    const session = await createSession({ userId: user._id, userAgent });

    const accessToken = generateAccessToken(user._id, session._id);
    const refreshToken = generateRefreshToken(user._id, session._id);

    const tokenObj = {
      token: refreshToken,
      userId: user._id,
    };

    await createToken(tokenObj);

    logger.info('Refresh token created for user', {
      userId: user._id,
      sessionId: session._id,
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: config.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    logger.info('User logged in successfully', {
      id: user._id,
    });

    const responseMessage = 'User was authenticated successfully';
    const responseData = {
      user,
      accessToken,
      refreshToken,
    };

    res
      .status(httpStatus.OK)
      .json(successResponse(responseMessage, responseData));
  } catch (error: any) {
    res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json(errorResponse(error?.message || 'Internal Server Error!'));

    logger.error('Error during user registration', error?.message);

    next(error);
  }
};

export default verifyMFAForLogin;
