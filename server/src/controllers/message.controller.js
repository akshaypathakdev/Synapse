import {
  createMessageService,
  getConversationMessagesService,
  updateMessageService,
  deleteMessageService,
} from "../services/message.service.js";
import { ApiResponse } from "../utils/ApiResponse.util.js";
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { HTTP_STATUS } from "../constants/constants.js";

// Create a new message
const createMessage = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const message = await createMessageService(userId, req.body);

  return res
    .status(HTTP_STATUS.CREATED)
    .json(
      new ApiResponse(
        HTTP_STATUS.CREATED,
        message,
        "Message created successfully"
      )
    );
});

// Get paginated messages belonging to a conversation
const getConversationMessages = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { conversationId } = req.params;

  // Extract pagination parameters
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;

  const messages = await getConversationMessagesService(
    conversationId,
    userId,
    page,
    limit
  );

  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(HTTP_STATUS.OK, messages, "Messages fetched successfully")
    );
});

// Update message content
const updateMessage = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { messageId } = req.params;
  const { content } = req.body;

  const message = await updateMessageService(messageId, userId, content);

  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(HTTP_STATUS.OK, message, "Message updated successfully")
    );
});

// Soft-delete a message
const deleteMessage = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { messageId } = req.params;

  const message = await deleteMessageService(messageId, userId);

  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(HTTP_STATUS.OK, message, "Message deleted successfully")
    );
});

export { createMessage, getConversationMessages, updateMessage, deleteMessage };
