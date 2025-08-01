import { Types } from 'mongoose';
import { NextFunction, Request, Response } from 'express';
import speakeasy from 'speakeasy';

import { httpStatus } from '@/libs/http-status';
import { errorResponse, successResponse } from '@/helpers/http-responses';
import { logger } from '@/libs/logger';
import { findUserById } from '@/services/auth/index.service';

const verifyMFASetup = async (
  req: Request<{}, {}, { code: string; secretKey: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const { code, secretKey } = req.body;
  const userId = req.userId;

  try {
    const user = await findUserById(userId as Types.ObjectId);

    if (!user) {
      res.status(httpStatus.BAD_REQUEST).json(errorResponse('User not found!'));

      return;
    }

    if (user.userPreferences.enable2FA) {
      res.status(httpStatus.ACCEPTED).json(
        successResponse('MFA is already enabled!', {
          userPreferences: {
            enable2FA: user.userPreferences.enable2FA,
          },
        }),
      );

      return;
    }

    const isValid = speakeasy.totp.verify({
      secret: secretKey,
      encoding: 'base32',
      token: code,
    });

    if (!isValid) {
      res
        .status(httpStatus.BAD_REQUEST)
        .json(errorResponse('Invalid MFA code. Please try again.'));

      return;
    }

    user.userPreferences.enable2FA = true;
    await user.save();

    logger.info('MFA setup completed!');

    const responseMessage = 'MFA setup completed successfully';
    const responseData = {
      userPreferences: {
        enable2FA: user.userPreferences.enable2FA,
      },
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

export default verifyMFASetup;
