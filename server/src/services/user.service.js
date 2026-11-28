import {
  findUserById,
  findUserByEmailOrUsername,
  createUser,
  getNewUserById,
  getUserById,
} from "../repositories/user.repository.js";
import { ApiError } from "../utils/ApiError.util.js";
import { asyncHandler } from "../utils/asyncHandler.util.js";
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

  const user = await getNewUserById(createdUser._id);

  return user;
};

const generateAccessAndRefreshToken = asyncHandler(
  async (userId, rememberMe) => {
    const user = await findUserById(userId);

    try {
      const accessToken = user.generateAccessToken();
      const refreshToken = user.generateRefreshToken(rememberMe);

      user.refreshToken = refreshToken;

      await user.save({ validateBeforeSave: false });

      return { accessToken, refreshToken };
    } catch (err) {
      throw new ApiError(
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        "Something went wrong while generating access and refresh tokens"
      );
    }
  }
);

export { generateAccessAndRefreshToken, registerUserService };
