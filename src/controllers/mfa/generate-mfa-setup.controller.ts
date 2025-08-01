import { Types } from 'mongoose';
import { NextFunction, Request, Response } from 'express';
import speakeasy from 'speakeasy';
import qrcode from 'qrcode';

import { httpStatus } from '@/libs/http-status';
import { errorResponse, successResponse } from '@/helpers/http-responses';
import { logger } from '@/libs/logger';
import { findUserById } from '@/services/auth/index.service';

const generateMFASetup = async (
  req: Request<{}, {}, {}>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const userId = req.userId;

  try {
    const user = await findUserById(userId as Types.ObjectId);

    if (!user) {
      res
        .status(httpStatus.BAD_REQUEST)
        .json(errorResponse('Something went wrong!'));

      return;
    }

    if (user.userPreferences.enable2FA) {
      res
        .status(httpStatus.BAD_REQUEST)
        .json(errorResponse('MFA already enabled'));

      return;
    }

    let secretKey = user.userPreferences.twoFactorSecret;

    if (!secretKey) {
      const secret = speakeasy.generateSecret({ name: 'CompleteAuth' });
      secretKey = secret.base32;
      user.userPreferences.twoFactorSecret = secretKey;
      await user.save();
    }

    const url = speakeasy.otpauthURL({
      secret: secretKey,
      label: `${user.name}`,
      issuer: 'CompleteAuth',
      encoding: 'base32',
    });

    const qrImageUrl = await qrcode.toDataURL(url);
    logger.info('MFA URL Generated');

    const responseMessage = 'Scan the QR code or use the setup key.';
    const responseData = {
      secret: secretKey,
      qrImageUrl,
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

export default generateMFASetup;
