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

export { validateRegisterUser };
