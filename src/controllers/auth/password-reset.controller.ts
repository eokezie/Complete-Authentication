import { NextFunction, Request, Response } from 'express';

import { httpStatus } from '@/libs/http-status';
import { errorResponse, successResponse } from '@/helpers/http-responses';
import { logger } from '@/libs/logger';
import { findVerification } from '@/services/verification.service';
import { VerificationEnum } from '@/enums/verificactions.enums';
import { Password } from '@/libs/password';
import User from '@/models/user.model';
import Session from '@/models/session.model';

const passwordReset = async (
  req: Request<{}, {}, { password: string; verificationCode: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const { password, verificationCode } = req.body;

  if (!password) {
    res
      .status(httpStatus.BAD_REQUEST)
      .json(errorResponse('Password is required!'));

    return;
  }
  if (!verificationCode) {
    res
      .status(httpStatus.BAD_REQUEST)
      .json(errorResponse('Verification code is required!'));

    return;
  }

  try {
    const codeValid = await findVerification(
      verificationCode,
      VerificationEnum.PASSWORD_RESET,
    );

    if (!codeValid) {
      res
        .status(httpStatus.BAD_REQUEST)
        .json(errorResponse('Invalid or expired verification code!'));

      return;
    }

    const hashedPassword = await Password.toHash(password);

    const updatedUser = await User.findByIdAndUpdate(codeValid.userId, {
      password: hashedPassword,
    });

    if (!updatedUser) {
      res
        .status(httpStatus.BAD_REQUEST)
        .json(errorResponse('Password reset failed!'));

      return;
    }

    await codeValid.deleteOne();

    await Session.deleteMany({
      userId: updatedUser._id,
    });

    logger.info('User password updated', updatedUser._id);

    const responseMessage = 'User password updated';
    const responseData = updatedUser;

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

export default passwordReset;
