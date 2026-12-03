import { Router } from "express";
import {
  createMessage,
  getConversationMessages,
  updateMessage,
  deleteMessage,
} from "../controllers/message.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Protect all message routes
router.use(verifyJWT);

// Message routes
router.post("/", createMessage);
router.get("/:conversationId", getConversationMessages);
router.patch("/:messageId", updateMessage);
router.delete("/:messageId", deleteMessage);

export default router;
