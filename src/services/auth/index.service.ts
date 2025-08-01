import { Types } from 'mongoose';

import { IToken } from '@/types/token.types';
import { RegisterDto } from '@/types/auth.types';
import User from '@/models/user.model';
import Token from '@/models/token.model';

export const createUser = async (userObj: RegisterDto) => {
  return await User.create(userObj);
};

export const existingUser = async (email: string) => {
  return await User.exists({
    email,
  });
};

export const findUser = async (email: string) => {
  return await User.findOne({ email });
};

export const findUserById = async (id: Types.ObjectId) => {
  return await User.findById(id);
};

export const createToken = async (tokenObj: IToken) => {
  return await Token.create(tokenObj);
};

export const tokenExists = async (token: string) => {
  return await Token.exists({ token: token });
};

export const deleteToken = async (token: string) => {
  return await Token.deleteOne({ token: token });
};

export const userVerification = async (userId: string | Types.ObjectId) => {
  return await User.findByIdAndUpdate(
    userId,
    {
      isEmailVerified: true,
    },
    { new: true },
  );
};
