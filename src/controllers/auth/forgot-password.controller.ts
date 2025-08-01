import { NextFunction, Request, Response } from 'express';
import { Types } from 'mongoose';

import { httpStatus } from '@/libs/http-status';
import { errorResponse, successResponse } from '@/helpers/http-responses';
import { findUser } from '@/services/auth/index.service';
import { logger } from '@/libs/logger';
import { anHourFromNow, threeMinutesAgo } from '@/utils/date-time';
import {
  createVerification,
  verificationCount,
} from '@/services/verification.service';
import { VerificationEnum } from '@/enums/verificactions.enums';
import { sendEmail } from '@/mailers/mailer';
import { passwordResetTemplate } from '@/mailers/templates/auth.templates';
import config from '@/config';

const forgotPassword = async (
  req: Request<{}, {}, { email: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const { email } = req.body;

  if (!email) {
    res
      .status(httpStatus.BAD_REQUEST)
      .json(errorResponse('Email field is required!'));

    return;
  }

  try {
    const user = await findUser(email);
    if (!user) {
      res.status(httpStatus.BAD_REQUEST).json(errorResponse('User not!'));

      return;
    }

    const timeAgo = threeMinutesAgo();
    const maxAttempts = 2;

    const numberOfVerification = await verificationCount(user._id, timeAgo);

    if (numberOfVerification >= maxAttempts) {
      res
        .status(httpStatus.TOO_MANY_REQUEST)
        .json(errorResponse('Too many requests, try again later!'));

      return;
    }

    const expiresAt = anHourFromNow();

    const verification = await createVerification(
      user._id as Types.ObjectId,
      VerificationEnum.PASSWORD_RESET,
    );

    const resetLink = `${config.WHITELIST_ORIGINS}/reset-password?code=${
      verification.code
    }&exp=${expiresAt.getTime()}`;

    const { data } = await sendEmail({
      to: user.email,
      ...passwordResetTemplate(resetLink),
    });

    logger.info('Verification link sent successfully');

    const responseMessage = 'Verification link sent successfully';
    const responseData = {
      url: resetLink,
      emailId: data?.id,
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

export default forgotPassword;
