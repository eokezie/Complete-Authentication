import { NextFunction, Request, Response } from 'express';
import { Types } from 'mongoose';

import { httpStatus } from '@/libs/http-status';
import { errorResponse, successResponse } from '@/helpers/http-responses';
import { Password } from '@/libs/password';
import { RegisterDto } from '@/types/auth.types';
import { createUser, existingUser } from '@/services/auth/index.service';
import { logger } from '@/libs/logger';
import { createVerification } from '@/services/verification.service';
import { sendEmail } from '@/mailers/mailer';
import { verifyEmailTemplate } from '@/mailers/templates/auth.templates';
import config from '@/config';
import { VerificationEnum } from '@/enums/verificactions.enums';

const registerUser = async (
  req: Request<{}, {}, RegisterDto>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const { email, password, name } = req.body;

  if (!name) {
    res
      .status(httpStatus.BAD_REQUEST)
      .json(errorResponse('Name field is required!'));

    return;
  }

  if (!email) {
    res
      .status(httpStatus.BAD_REQUEST)
      .json(errorResponse('Email field is required!'));

    return;
  }

  if (!password) {
    res
      .status(httpStatus.BAD_REQUEST)
      .json(errorResponse('Password field is required!'));
    return;
  }

  try {
    const userExist = await existingUser(email);

    if (userExist) {
      res
        .status(httpStatus.BAD_REQUEST)
        .json(errorResponse('User already exists with this email!'));

      return;
    }

    const hashedPassword = await Password.toHash(password);
    const newUserObj = {
      name,
      password: hashedPassword,
      email,
    };

    const newUser = await createUser(newUserObj as RegisterDto);
    if (newUser) {
      const verification = await createVerification(
        newUser._id as Types.ObjectId,
        VerificationEnum.EMAIL_VERIFICATION,
      );

      const verificationUrl = `${config.WHITELIST_ORIGINS}/confirm-account?code=${verification.code}`;

      await sendEmail({
        to: newUser.email,
        ...verifyEmailTemplate(verificationUrl),
      });

      const responseMessage = 'User was registered successfully';
      const responseData = newUser;

      res
        .status(httpStatus.OK)
        .json(successResponse(responseMessage, responseData));
    }
  } catch (error: any) {
    res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json(errorResponse(error?.message || 'Internal Server Error!'));

    logger.error('Error during user registration', error?.message);

    next(error);
  }
};

export default registerUser;
