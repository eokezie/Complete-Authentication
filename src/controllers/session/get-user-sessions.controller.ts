import { Types } from 'mongoose';
import { NextFunction, Request, Response } from 'express';

import { httpStatus } from '@/libs/http-status';
import { errorResponse, successResponse } from '@/helpers/http-responses';
import { logger } from '@/libs/logger';
import { allSessions } from '@/services/session.service';

const getAllUserSession = async (
  req: Request<{}, {}, {}>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const userId = req.userId;
  const sessionId = req.sessionId;

  try {
    const sessions = await allSessions(userId as Types.ObjectId);

    if (!sessions) {
      res
        .status(httpStatus.BAD_REQUEST)
        .json(errorResponse('No session found!'));

      return;
    }

    const modifySessions = sessions.map((session) => ({
      ...session.toObject(),
      ...(session.id === sessionId && {
        isCurrent: true,
      }),
    }));

    logger.info('MFA setup completed!');

    const responseMessage = 'Retrieved all session successfully';
    const responseData = modifySessions;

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

export default getAllUserSession;
