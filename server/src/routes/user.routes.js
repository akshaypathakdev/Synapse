import { Router } from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  getCurrentUser,
  searchUsers,
  updateBio,
  updateUserDetails,
  updateAvatar,
} from "../controllers/user.controller.js";
import {
  validateRegisterUser,
  validateLoginUser,
  validateSearchUsers,
  validateUpdateBio,
  validateUpdateUserDetails,
  validateUpdateAvatar,
} from "../validators/user.validator.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();
// Register
router.route("/register").post(validateRegisterUser, registerUser);

// Login
router.route("/login").post(validateLoginUser, loginUser);

//Logout
router.route("/logout").post(verifyJWT, logoutUser);

//Refresh Access Token
router.route("/refresh-token").post(refreshAccessToken);

// Get current logged in user
router.route("/current-user").get(verifyJWT, getCurrentUser);

// Search users through texts
router.route("/search").get(verifyJWT, validateSearchUsers, searchUsers);

// Add/Update user bio
router.route("/bio").patch(verifyJWT, validateUpdateBio, updateBio);

// Update user details (username and fullName)
router
  .route("/details")
  .patch(verifyJWT, validateUpdateUserDetails, updateUserDetails);

// Add/Update Avatar
router
  .route("/avatar")
  .patch(
    verifyJWT,
    upload.single("avatar"),
    validateUpdateAvatar,
    updateAvatar
  );

export default router;
