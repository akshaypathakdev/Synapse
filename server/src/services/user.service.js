import jwt from "jsonwebtoken";
import { ENV } from "../config/env.config.js";
import {
  findUserById,
  findUserByEmailOrUsername,
  createUser,
  getUserByEmailOrUsername,
  unsetRefreshToken,
  searchUsers,
  getUserById,
  updateUserBio,
  findUserByUsername,
  updateUserDetails,
  updateUserAvatar,
} from "../repositories/user.repository.js";
import { ApiError } from "../utils/ApiError.util.js";
import { HTTP_STATUS } from "../constants/constants.js";

const registerUserService = async (body) => {
  const { fullName, email, username, password } = body;

  await findUserByEmailOrUsername(username, email);

  const createdUser = await createUser({
    fullName,
    email,
    username,
    password,
  });

  if (!createdUser) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      "Something went wrong while registering the user"
    );
  }

  const user = createdUser.toObject();
  delete user.password;
  delete user.refreshToken;

  return user;
};

const loginUserService = async (body) => {
  const { username, email, password, rememberMe } = body;

  const user = await getUserByEmailOrUsername(username, email);

  const isPasswordValid = await user.isPasswordCorrect(password);

  if (!isPasswordValid) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid Credentials");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id,
    rememberMe
  );

  const loggedInUser = user.toObject();
  delete loggedInUser.password;
  delete loggedInUser.refreshToken;

  return { loggedInUser, accessToken, refreshToken };
};

const logoutUserService = async (userId) => {
  await unsetRefreshToken(userId);
};

const refreshAccessTokenService = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Unauthorized request");
  }

  let decodedToken;

  try {
    decodedToken = jwt.verify(incomingRefreshToken, ENV.JWT_REFRESH_SECRET);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Refresh token expired");
    }

    if (error.name === "JsonWebTokenError") {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Invalid refresh token");
    }

    throw error;
  }

  const user = await findUserById(decodedToken._id);

  if (decodedToken.sessionVersion !== user.sessionVersion) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      "Session expired. Please login again."
    );
  }

  if (incomingRefreshToken !== user.refreshToken) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      "Refresh token is expired or used"
    );
  }

  const rememberMe = decodedToken.rememberMe;

  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id,
    rememberMe
  );

  return { accessToken, refreshToken, rememberMe };
};

const generateAccessAndRefreshToken = async (userId, rememberMe) => {
  const user = await findUserById(userId);

  try {
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken(rememberMe);

    user.refreshToken = refreshToken;

    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (err) {
    console.log(err);
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      "Something went wrong while generating access and refresh tokens"
    );
  }
};

const getCurrentUserService = async (userId) => {
  const user = await getUserById(userId);

  return user;
};

const searchUsersService = async ({ q, page = 1, limit = 10, userId }) => {
  q = q.trim();

  // Convert page and limit to numbers
  const parsedPage = Number.parseInt(page, 10);
  const parsedLimit = Number.parseInt(limit, 10);

  // Make sure page is at least 1
  page = Number.isNaN(parsedPage) ? 1 : Math.max(parsedPage, 1);

  // Keep limit between 1 and 20
  limit = Number.isNaN(parsedLimit)
    ? 10
    : Math.min(Math.max(parsedLimit, 1), 20);

  // Escape special regex characters so the query is treated as plain text
  const escapedQuery = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const searchRegex = new RegExp(escapedQuery, "i");

  // Search users and return the paginated result
  const result = await searchUsers({
    searchRegex,
    page,
    limit,
    userId,
  });

  return result;
};

const updateBioService = async (userId, bio) => {
  const updatedUser = await updateUserBio(userId, bio);

  return updatedUser;
};

const updateUserDetailsService = async (userId, body) => {
  const { username, fullName } = body;

  const updateFields = {};

  if (fullName !== undefined) {
    updateFields.fullName = fullName;
  }

  if (username !== undefined) {
    const existingUser = await findUserByUsername(username, userId);

    if (existingUser) {
      throw new ApiError(HTTP_STATUS.CONFLICT, "Username already exists");
    }

    updateFields.username = username;
  }

  const user = await updateUserDetails(userId, updateFields);

  return user;
};

const updateUserAvatarService = async (userId, avatarLocalPath) => {
  const avatar = await uploadOnB2(avatarLocalPath);

  if (!avatar?.url) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      "Error while uploading avatar"
    );
  }

  const { user, oldAvatar } = await updateUserAvatar(userId, avatar.url);

  // Delete the old avatar after successfully updating it.
  if (oldAvatar) {
    deleteFromB2(oldAvatar).catch((err) => {
      console.error("Failed to delete old avatar:", err.message);
    });
  }

  return user;
};

export {
  registerUserService,
  loginUserService,
  logoutUserService,
  refreshAccessTokenService,
  getCurrentUserService,
  searchUsersService,
  updateBioService,
  updateUserDetailsService,
  updateUserAvatarService,
};
