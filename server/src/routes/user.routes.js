import {Router} from "express";
import { registerUser } from "../controllers/user.controller.js";
import { validateRegisterUser } from "../validators/user.validator.js";

const router = Router();
// Register
router.route("/register").post(
  validateRegisterUser,
  registerUser
);

export default router;