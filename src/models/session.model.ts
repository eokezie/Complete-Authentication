import { Schema, model } from 'mongoose';

import { SessionDocument } from '@/types/session.types';
import { thirtyDaysFromNow } from '@/utils/date-time';

const sessionSchema = new Schema<SessionDocument>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    index: true,
    required: true,
  },
  userAgent: {
    type: String,
    required: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  expiredAt: {
    type: Date,
    required: true,
    default: thirtyDaysFromNow,
  },
});

sessionSchema.set('toJSON', { virtuals: true });
export default model<SessionDocument>('Session', sessionSchema);
