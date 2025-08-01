import { Types } from 'mongoose';

import { VerificationEnum } from '@/enums/verificactions.enums';
import { fortyFiveMinutesFromNow } from '@/utils/date-time';
import Verification from '@/models/verification.model';

export const createVerification = async (
  userId: string | Types.ObjectId,
  type: string,
) => {
  return await Verification.create({
    userId,
    type: type,
    expiresAt: fortyFiveMinutesFromNow(),
  });
};

export const verificationCount = async (
  userId: string | Types.ObjectId,
  timeAgo: string | Date,
) => {
  return await Verification.countDocuments({
    userId,
    type: VerificationEnum.PASSWORD_RESET,
    expiresAt: { $gt: timeAgo },
  });
};

export const isCodeValid = async (code: string) => {
  return await Verification.findOne({
    code: code,
    type: VerificationEnum.EMAIL_VERIFICATION,
    expiresAt: { $gt: new Date() },
  });
};

export const findVerification = async (code: string, type: string) => {
  return await Verification.findOne({
    code,
    type: type,
    expiresAt: { $gt: new Date() },
  });
};
