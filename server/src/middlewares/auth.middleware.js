
import jwt from "jsonwebtoken";
import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.util.js";
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { HTTP_STATUS } from "../constants/constants.js";
import { ENV } from "../config/env.config.js";

const verifyJWT = asyncHandler(async (req, res, next) => {
  try {
    const token =
      req.cookies?.accessToken ??
      req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      throw new ApiError(
        HTTP_STATUS.UNAUTHORIZED,
        "Unauthorized request!"
      );
    }

    const decodedToken = jwt.verify(token, ENV.JWT_ACCESS_SECRET);

    const user = await User.findById(decodedToken?._id).select([
      "-password -refreshToken",
    ]);

    if (!user) {
      throw new ApiError(
        HTTP_STATUS.UNAUTHORIZED,
        "Invalid or expired access token"
      );
    }

    if (decodedToken.sessionVersion !== user.sessionVersion) {
      throw new ApiError(
        HTTP_STATUS.UNAUTHORIZED,
        "Session expired. Please login again."
      );
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      "Invalid or expired access token!"
    );
  }
});

export { verifyJWT };
