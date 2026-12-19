import {
  createMessageService,
  getConversationMessagesService,
  updateMessageService,
  deleteMessageService,
} from "../services/message.service.js";
import { ApiResponse } from "../utils/ApiResponse.util.js";
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { HTTP_STATUS } from "../constants/constants.js";
import { emitDeleteMessage, emitNewMessage, emitUpdateMessage } from "../sockets/emitters/message.emitter.js";

// Create a new message
const createMessage = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const message = await createMessageService(userId, req.body);

  // Architecture: REST API handles message validation, authorization, and database persistence.
  // After successful creation, Socket.IO broadcasts the message to the conversation's room,
  // ensuring only sockets belonging to authorized conversation participants receive it.
  const io = req.app.get("io");

  // Broadcast message to conversation participants
  if (io) emitNewMessage(io, message);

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

  const io = req.app.get("io");
  if(io) emitUpdateMessage(io, message);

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

  const io = req.app.get("io");

  if(io) emitDeleteMessage(io, message);

  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(HTTP_STATUS.OK, message, "Message deleted successfully")
    );
});

export { createMessage, getConversationMessages, updateMessage, deleteMessage };

/**
 * Socket.IO provides two flexible mechanisms for organizing real-time communication:
 *
 * 1. Custom Rooms:
 *    - Logical groups of connected sockets.
 *    - We define room names and decide which sockets can join them.
 *    - Used to control who receives a particular event.
 *    - Example: A personal room (`userId`) or a conversation room
 *      (`conversation:${conversationId}`).
 *
 * 2. Custom Events:
 *    - Named communication events that we define ourselves.
 *    - We decide when to emit them and what data they carry.
 *    - Both frontend and backend must agree on event names and payload structures.
 *    - Example: `conversation:join`, `conversation:leave`, `message:new`.
 *
 * In short:
 * - Rooms determine WHO receives an event.
 * - Events determine WHAT communication takes place.
 *
 * Socket.IO provides the underlying mechanisms; we design the
 * communication structure according to our application's requirements.
 */