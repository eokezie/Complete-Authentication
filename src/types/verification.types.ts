import { VerificationEnum } from '@/enums/verificactions.enums';
import mongoose from 'mongoose';

export interface VerificationCodeDocument extends Document {
  userId: mongoose.Types.ObjectId;
  code: string;
  type: VerificationEnum;
  expiresAt: Date;
  createdAt: Date;
}
