import { Router } from "express";
import {
  createConversation,
  getUserConversations,
  getConversationById,
  deleteConversation,
} from "../controllers/conversation.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// All conversation routes require authentication
router.use(verifyJWT);

// Create a conversation
router.post("/", createConversation);

// Get all conversations of the authenticated user
router.get("/", getUserConversations);

// Get a specific conversation
router.get("/:conversationId", getConversationById);

// Delete a specific conversation
router.delete("/:conversationId", deleteConversation);

export default router;
