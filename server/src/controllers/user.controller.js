import { HTTP_STATUS } from "../constants/constants.js";
import {
  registerUserService,
  loginUserService,
  logoutUserService,
  refreshAccessTokenService,
  getCurrentUserService,
  searchUsersService,
  updateBioService,
  updateUserDetailsService,
  updateUserAvatarService
} from "../services/user.service.js";
import { ApiResponse } from "../utils/ApiResponse.util.js";
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { options, refreshTokenOptions } from "../config/options.config.js";

const registerUser = asyncHandler(async (req, res) => {
  const user = await registerUserService(req.body);

  return res
    .status(HTTP_STATUS.CREATED)
    .json(
      new ApiResponse(
        HTTP_STATUS.CREATED,
        user,
        "User Registered Successfully!"
      )
    );
});

const loginUser = asyncHandler(async (req, res) => {
  const { loggedInUser, accessToken, refreshToken } = await loginUserService(
    req.body
  );

  return res
    .status(HTTP_STATUS.OK)
    .cookie("accessToken", accessToken, options)
    .cookie(
      "refreshToken",
      refreshToken,
      refreshTokenOptions(req.body.rememberMe)
    )
    .json(
      new ApiResponse(
        HTTP_STATUS.OK,
        {
          user: loggedInUser,
          accessToken,
          refreshToken,
        },
        "User logged in successfully"
      )
    );
});

const logoutUser = asyncHandler(async (req, res) => {
  await logoutUserService(req.user._id);

  return res
    .status(HTTP_STATUS.OK)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", refreshTokenOptions())
    .json(new ApiResponse(HTTP_STATUS.OK, {}, "User logged out successfully"));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies?.refreshToken || req.body?.refreshToken;

  const { accessToken, refreshToken, rememberMe } =
    await refreshAccessTokenService(incomingRefreshToken);

  return res
    .status(HTTP_STATUS.OK)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, refreshTokenOptions(rememberMe))
    .json(
      new ApiResponse(
        HTTP_STATUS.OK,
        { accessToken },
        "Access token refreshed successfully"
      )
    );
});

const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await getCurrentUserService(req.user._id);

  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, user, "User fetched successfully"));
});

const searchUsers = asyncHandler(async (req, res) => {
  const { q, page, limit } = req.query;

  const result = await searchUsersService({
    q,
    page,
    limit,
    userId: req.user?._id,
  });

  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(HTTP_STATUS.OK, result, "Users searched successfully.")
    );
});

const updateBio = asyncHandler(async (req, res) => {
  const { bio } = req.body;

  const user = await updateBioService(req.user._id, bio);

  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, user, "About updated successfully"));
});

const updateUserDetails = asyncHandler(async (req, res) => {
  const user = await updateUserDetailsService(req.user._id, req.body);

  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(
        HTTP_STATUS.OK,
        user,
        "Account details updated successfully"
      )
    );
});

const updateFiles = asyncHandler(async (req, res) => {
  if (!req.files) throw new APIError(400, "Files are missing");

  const avatarLocalPath = req.files?.avatar?.[0]?.path;
  const coverImageLocalPath = req.files?.coverImage?.[0]?.path;

  if (!(avatarLocalPath || coverImageLocalPath)) {
    throw new APIError(400, "At least one file is required!");
  }

  // Upload avatar + cover image concurrently instead of one after another.
  const [avatar, coverImage] = await Promise.all([
    avatarLocalPath
      ? uploadOnCloudinary(avatarLocalPath)
      : Promise.resolve(null),
    coverImageLocalPath
      ? uploadOnCloudinary(coverImageLocalPath)
      : Promise.resolve(null),
  ]);

  if (avatarLocalPath && !avatar?.url) {
    // !avatar?.url because if uploadOnCloudinary() returns null, then avatar.url throws:
    // "Cannot read properties of null"
    throw new APIError(400, "Error while uploading on avatar");
  }

  if (coverImageLocalPath && !coverImage?.url) {
    throw new APIError(500, "Error while uploading on cover image");
  }

  const updateFields = {};
  if (avatar?.url) updateFields.avatar = avatar.url;
  if (coverImage?.url) updateFields.coverImage = coverImage.url;

  // Single DB round trip: get the pre-update doc (for old asset URLs) AND
  // apply the update at the same time.
  const oldUser = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updateFields },
    { returnDocument: "before" }
  ).select("avatar coverImage");

  if (!oldUser) {
    throw new APIError(404, "User not found");
  }

  const oldAvatar = oldUser.avatar;
  const oldCoverImg = oldUser.coverImage;

  // Fetch the fresh doc to return to the client.
  const user = await User.findById(req.user._id).select(
    "-password -refreshToken"
  );

  if (!user) {
    throw new APIError(404, "User not found");
  }

  // Clean up old Cloudinary assets in the background — don't block the
  // response on this, and don't fail an otherwise-successful update just
  // because stale-asset cleanup had a hiccup.
  const cleanupTasks = [];

  if (avatarLocalPath && oldAvatar) {
    cleanupTasks.push(deleteFromCloudinary(oldAvatar));
  }

  if (coverImageLocalPath && oldCoverImg) {
    cleanupTasks.push(deleteFromCloudinary(oldCoverImg));
  }

  if (cleanupTasks.length) {
    Promise.all(cleanupTasks).catch((err) => {
      console.error("Failed to delete old Cloudinary asset(s):", err.message);
    });
  }

  return res
    .status(200)
    .json(new APIResponse(200, user, "File(s) updated successfully!"));
});

const updateAvatar = asyncHandler(async (req, res) => {
  const user = await updateUserAvatarService(req.user._id, req.file.path);

  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, user, "Avatar updated successfully"));
});

export {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  getCurrentUser,
  searchUsers,
  updateBio,
  updateUserDetails,
  updateAvatar
};
