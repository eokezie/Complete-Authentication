import { Types } from 'mongoose';
import { NextFunction, Request, Response } from 'express';

import { httpStatus } from '@/libs/http-status';
import { errorResponse, successResponse } from '@/helpers/http-responses';
import { logger } from '@/libs/logger';
import { findUserById } from '@/services/auth/index.service';

const revokeMFASetup = async (
  req: Request<{}, {}, {}>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const userId = req.userId;

  try {
    const user = await findUserById(userId as Types.ObjectId);

    if (!user) {
      res.status(httpStatus.BAD_REQUEST).json(errorResponse('User not found!'));

      return;
    }

    if (!user.userPreferences.enable2FA) {
      res
        .status(httpStatus.BAD_REQUEST)
        .json(errorResponse('MFA is not enabled!'));

      return;
    }

    user.userPreferences.twoFactorSecret = undefined;
    user.userPreferences.enable2FA = false;
    await user.save();

    logger.info('MFA setup completed!');

    const responseMessage = 'MFA revoke successfully';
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

export default revokeMFASetup;
