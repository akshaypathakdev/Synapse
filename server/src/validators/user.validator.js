import { ApiError } from "../utils/ApiError.util.js";
import { HTTP_STATUS } from "../constants/constants.js";
import {
  isValidFullName,
  isValidEmail,
  isValidUsername,
  isValidPassword,
} from "../utils/validation.util.js";

const validateRegisterUser = (req, res, next) => {
  try {
    let { fullName, email, username, password } = req.body;

    if (
      [fullName, email, username, password].some(
        (field) => typeof field !== "string" || field?.trim() === ""
      )
    ) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "All fields are required!");
    }

    if (!isValidFullName(fullName)) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid full name");
    }

    if (!isValidEmail(email)) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid email");
    }

    if (!isValidUsername(username)) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        "Username must be 3-20 characters and contain only letters, numbers, underscores and dots"
      );
    }

    if (!isValidPassword(password)) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        "Password must be at least 8 characters and contain uppercase, lowercase, and a number"
      );
    }

    fullName =
      fullName.charAt(0).toUpperCase() + fullName.slice(1).toLowerCase();
    username = username.toLowerCase();

    req.body.fullName = fullName;
    req.body.username = username;

    next();
  } catch (error) {
    next(error);
  }
};

const validateLoginUser = (req, res, next) => {
  try {
    const { username, email } = req.body;

    if (!username && !email) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        "Username or email is required"
      );
    }

    if (username && !isValidUsername(username.trim())) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid username");
    }

    if (email && !isValidEmail(email.trim())) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid email");
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateSearchUsers = (req, res, next) => {
  try {
    const { q } = req.query;

    if (typeof q !== "string" || q.trim().length < 2) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        "Search query must contain at least 2 characters."
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateUpdateBio = (req, res, next) => {
  try {
    const { bio } = req.body;

    if (bio === undefined || typeof bio !== "string") {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Bio field is required");
    }

    const trimmedAbout = bio.trim();

    if (trimmedAbout.length > 500) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        "Bio cannot exceed 500 characters"
      );
    }

    req.body.bio = trimmedAbout;

    next();
  } catch (error) {
    next(error);
  }
};

const validateUpdateUserDetails = (req, res, next) => {
  try {
    const { username, fullName } = req.body;

    if (!username && !fullName) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        "At least one field is required!"
      );
    }

    if (username !== undefined && typeof username !== "string") {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid username");
    }

    if (fullName !== undefined && typeof fullName !== "string") {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid full name");
    }

    if (fullName !== undefined && !isValidFullName(fullName.trim())) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid full name");
    }

    if (username !== undefined && !isValidUsername(username.trim())) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid username");
    }

    if (username !== undefined) {
      req.body.username = username.trim().toLowerCase();
    }

    if (fullName !== undefined) {
      req.body.fullName = fullName.trim();
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateUpdateAvatar = (req, res, next) => {
  try {
    const avatarLocalPath = req.file?.path || req.files?.avatar?.[0]?.path;

    if (!avatarLocalPath) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Avatar file is required");
    }

    next();
  } catch (error) {
    next(error);
  }
};

export {
  validateRegisterUser,
  validateLoginUser,
  validateSearchUsers,
  validateUpdateBio,
  validateUpdateUserDetails,
  validateUpdateAvatar,
};
