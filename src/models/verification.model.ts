import { Schema, model } from 'mongoose';

import { VerificationCodeDocument } from '@/types/verification.types';
import { generateUniqueCode } from '@/utils/uuid';

const verificationSchema = new Schema<VerificationCodeDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
      required: true,
    },
    code: {
      type: String,
      unique: true,
      required: true,
      default: generateUniqueCode,
    },
    type: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true },
);

verificationSchema.set('toJSON', { virtuals: true });
export default model<VerificationCodeDocument>(
  'Verification',
  verificationSchema,
);
