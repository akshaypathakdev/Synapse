import { HTTP_STATUS } from "../constants/constants.js";
import { registerUserService } from "../services/user.service.js";
import { ApiResponse } from "../utils/ApiResponse.util.js";
import { asyncHandler } from "../utils/asyncHandler.util.js";

const registerUser = asyncHandler(async (req, res) => {
  const user = await registerUserService(req.body);

  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(201, user, "User Registered Successfully!"));
});

// const loginUser = asyncHandler(async(req, res) => {});

export { registerUser };
