import { Types } from 'mongoose';
import { NextFunction, Request, Response } from 'express';

import { httpStatus } from '@/libs/http-status';
import { errorResponse, successResponse } from '@/helpers/http-responses';
import { logger } from '@/libs/logger';
import { findSessionByID } from '@/services/session.service';

const getSingleSession = async (
  req: Request<{}, {}, {}>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const sessionId = req.sessionId;

  if (!sessionId) {
    res
      .status(httpStatus.BAD_REQUEST)
      .json(errorResponse('Session ID not found!'));

    return;
  }

  try {
    const user = await findSessionByID(sessionId as string);

    logger.info('Session retrieved successfully!');

    const responseMessage = 'Session retrieved successfully!';
    const responseData = user;

    res
      .status(httpStatus.OK)
      .json(successResponse(responseMessage, responseData));
  } catch (error: any) {
    res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json(errorResponse(error?.message || 'Internal Server Error!'));

    logger.error('Error:', error?.message);

    next(error);
  }
};

export default getSingleSession;
