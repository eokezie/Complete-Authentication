import { NextFunction, Request, Response } from 'express';

import { LoginDto } from '@/types/auth.types';
import { errorResponse, successResponse } from '@/helpers/http-responses';
import { httpStatus } from '@/libs/http-status';
import { logger } from '@/libs/logger';
import { createToken, findUser } from '@/services/auth/index.service';
import { Password } from '@/libs/password';
import { createSession } from '@/services/session.service';
import { generateAccessToken, generateRefreshToken } from '@/libs/jwt';
import config from '@/config';

const loginUser = async (
  req: Request<{}, {}, LoginDto>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const { email, password } = req.body;
  const userAgent = req.headers['user-agent'];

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
    const user = await findUser(email);

    if (!user) {
      logger.error(
        `Login Failed: No user exists with this email addres -: ${email}`,
      );
      res
        .status(httpStatus.BAD_REQUEST)
        .json(errorResponse('Invalid email or password provided!'));
      return;
    }

    const passwordMatch = await Password.compare(user.password, password);
    if (!passwordMatch) {
      res
        .status(httpStatus.BAD_REQUEST)
        .json(errorResponse('Invalid email or password provided!'));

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
      mfaRequired: user?.userPreferences?.enable2FA,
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

    logger.error('Something went wrong:', error?.message);

    next(error);
  }
};

export default loginUser;
