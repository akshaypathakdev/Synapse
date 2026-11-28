import mongoose from "mongoose";
import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.util.js";
import { HTTP_STATUS } from "../constants/constants.js";

const findUserById = async (userId) => {
  if (!userId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "User id is required!");
  }

  if (!mongoose.isValidObjectId(userId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid user id!");
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "User not found!");
  }

  return user;
};

const findUserByEmailOrUsername = async (username, email) => {
  const existedUser = await User.findOne({
    $or: [{ username }, { email }],
  });

  if (existedUser) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      "User with email or username already exists"
    );
  }
};

const createUser = async ({ username, fullName, email, password }) => {
  const user = await User.create({
    username,
    fullName,
    email,
    password,
  });

  return user;
};

const getNewUserById = async (id) => {
  const createdUser = await User.findById(id).select("-password -refreshToken");

  if (!createdUser) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      "Something went wrong while registering the user"
    );
  }

  return createdUser;
};

const getUserById = async (id) => {
  const user = await User.findById(id).select("-password -refreshToken");

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "User not found!");
  }

  return user;
};

export {
  findUserById,
  findUserByEmailOrUsername,
  createUser,
  getNewUserById,
  getUserById,
};
