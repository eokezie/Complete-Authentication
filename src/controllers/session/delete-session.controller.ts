import { NextFunction, Request, Response } from 'express';

import { httpStatus } from '@/libs/http-status';
import { errorResponse, successResponse } from '@/helpers/http-responses';
import { logger } from '@/libs/logger';
import { findSessionByIdAndUserAndDelete } from '@/services/session.service';

const deleteSession = async (
  req: Request<{ sessionId: string }, {}, {}>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const userId = req.userId;
  const { sessionId } = req.params;

  if (!sessionId) {
    res
      .status(httpStatus.BAD_REQUEST)
      .json(errorResponse('Session ID not found!'));

    return;
  }

  try {
    await findSessionByIdAndUserAndDelete(sessionId as string, userId);

    logger.info('Session remove successfully!');

    const responseMessage = 'Session remove successfully!';
    const responseData = null;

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

export default deleteSession;
