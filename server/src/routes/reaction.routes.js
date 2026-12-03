import { Router } from "express";
import {
  addOrUpdateReaction,
  getMessageReactions,
  removeReaction,
} from "../controllers/reaction.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Protect all reaction routes
router.use(verifyJWT);

// Add or update a reaction
router.put("/:messageId", addOrUpdateReaction);

// Get paginated message reactions
router.get("/:messageId", getMessageReactions);

// Remove a reaction
router.delete("/:messageId", removeReaction);

export default router;
