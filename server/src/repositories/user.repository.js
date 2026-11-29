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
    $or: [...(username ? [{ username }] : []), ...(email ? [{ email }] : [])],
  });

  if (existedUser) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      "User with email or username already exists"
    );
  }
};

const getUserByEmailOrUsername = async (username, email) => {
  // Dynamically builds the $or query using only the provided username/email,
  // excluding missing identifiers to avoid unintended database matches.
  const user = await User.findOne({
    $or: [...(username ? [{ username }] : []), ...(email ? [{ email }] : [])],
  });

  if (!user) {
    throw new ApiError(404, "User does not exist");
  }

  return user;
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

const getUserById = async (id) => {
  const user = await User.findById(id).select("-password -refreshToken");

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "User not found!");
  }

  return user;
};

const unsetRefreshToken = async (userId) => {
  const user = await User.findByIdAndUpdate(userId, {
    $unset: {
      refreshToken: 1,
    },
  });

  return user;
};

const searchUsers = async ({ searchRegex, page, limit, userId }) => {
  const pipeline = [
    {
      $match: {
        ...(userId && {
          _id: { $ne: new mongoose.Types.ObjectId(userId) },
        }),
        $or: [{ username: searchRegex }, { fullName: searchRegex }],
      },
    },
    {
      $sort: {
        username: 1,
        _id: 1,
      },
    },
    {
      $project: {
        username: 1,
        fullName: 1,
        avatar: 1,
      },
    },
  ];

  const result = await User.aggregatePaginate(User.aggregate(pipeline), {
    page,
    limit,
  });

  return result;
};

const updateUserBio = async (userId, bio) => {
  const user = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        bio,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  ).select("-password -refreshToken");

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "User not found");
  }

  return user;
};

const findUserByUsername = async (username, userId) => {
  const existingUser = await User.findOne({
    username,
    _id: { $ne: userId },
  });

  return existingUser;
};

const updateUserDetails = async (userId, updateFields) => {
  const user = await User.findByIdAndUpdate(
    userId,
    {
      $set: updateFields,
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  ).select("-password -refreshToken");

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "User not found");
  }

  return user;
};

const updateUserAvatar = async (userId, avatarUrl) => {
  const oldUser = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        avatar: avatarUrl,
      },
    },
    {
      returnDocument: "before",
      runValidators: true,
    }
  ).select("avatar");

  if (!oldUser) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "User not found");
  }

  const user = await User.findById(userId).select("-password -refreshToken");

  return {
    user,
    oldAvatar: oldUser.avatar,
  };
};

export {
  findUserById,
  findUserByEmailOrUsername,
  createUser,
  getUserByEmailOrUsername,
  getUserById,
  unsetRefreshToken,
  searchUsers,
  updateUserBio,
  findUserByUsername,
  updateUserDetails,
  updateUserAvatar
};
