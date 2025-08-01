import { Types } from 'mongoose';

import Session from '@/models/session.model';

interface SessionDto {
  userId: string | Types.ObjectId;
  userAgent?: string;
}

export const createSession = async ({ userId, userAgent }: SessionDto) => {
  return await Session.create({
    userId: userId,
    userAgent,
  });
};

export const findSessionAndDelete = async (
  sessionId: string | Types.ObjectId | undefined,
) => {
  return await Session.findByIdAndDelete(sessionId);
};

export const allSessions = async (
  userId: string | Types.ObjectId | undefined,
) => {
  return await Session.find(
    {
      userId,
      expiredAt: { $gt: Date.now() },
    },
    {
      _id: 1,
      userId: 1,
      userAgent: 1,
      createdAt: 1,
      expiredAt: 1,
    },
    {
      sort: {
        createdAt: -1,
      },
    },
  );
};

export const findSessionByID = async (sessionId: string | Types.ObjectId) => {
  return await Session.findById(sessionId)
    .populate('userId')
    .select('-expiresAt');
};

export const findSessionByIdAndUserAndDelete = async (
  sessionId: string | Types.ObjectId | undefined,
  userId: string | Types.ObjectId | undefined,
) => {
  return await Session.findByIdAndDelete({
    _id: sessionId,
    userId: userId,
  });
};
