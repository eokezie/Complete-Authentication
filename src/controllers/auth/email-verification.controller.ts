import { NextFunction, Request, Response } from 'express';

import { httpStatus } from '@/libs/http-status';
import { errorResponse, successResponse } from '@/helpers/http-responses';
import { userVerification } from '@/services/auth/index.service';
import { logger } from '@/libs/logger';
import { isCodeValid } from '@/services/verification.service';

const emailVerification = async (
  req: Request<{}, {}, { code: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const { code } = req.body;

  if (!code) {
    res
      .status(httpStatus.BAD_REQUEST)
      .json(errorResponse('Code field is required!'));

    return;
  }

  try {
    const codeValid = await isCodeValid(code);
    console.log('I GOT HERE');
    console.log(codeValid);
    if (!codeValid) {
      res
        .status(httpStatus.BAD_REQUEST)
        .json(errorResponse('Invalid or expired verification code!'));

      return;
    }

    console.log(codeValid.userId, 'USER ID');

    const updateUser = await userVerification(codeValid.userId);
    if (!updateUser) {
      res
        .status(httpStatus.BAD_REQUEST)
        .json(errorResponse('Unable to verify email address!'));

      return;
    }

    await codeValid.deleteOne();

    logger.info('User was verified successfully', updateUser._id);

    const responseMessage = 'User was verified successfully';
    const responseData = updateUser;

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

export default emailVerification;
