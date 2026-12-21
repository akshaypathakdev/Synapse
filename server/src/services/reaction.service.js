import mongoose from "mongoose";
import {
  createReaction,
  updateReaction,
  getMessageReactions,
  deleteReaction,
} from "../repositories/reaction.repository.js";
import { getMessageById } from "../repositories/message.repository.js";
import { getConversationById } from "../repositories/conversation.repository.js";
import { ApiError } from "../utils/ApiError.util.js";
import { HTTP_STATUS } from "../constants/constants.js";

// Verify that a message exists and the user belongs to its conversation
const validateMessageAccess = async (messageId, userId) => {
  if (!mongoose.isValidObjectId(messageId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid message ID");
  }

  const message = await getMessageById(messageId);

  // console.log(message);
  if (!message || message.deletedAt) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Message not found");
  }

  const conversation = await getConversationById(
    message.conversationId,
    userId
  );

  if (!conversation) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Message not found");
  }

  return message;
};

// Add a new reaction or update the existing one
const addOrUpdateReactionService = async (messageId, userId, emoji) => {
  const message = await validateMessageAccess(messageId, userId);

  if (typeof emoji !== "string" || !emoji.trim()) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid reaction emoji");
  }

  try {
    const reaction = await createReaction({
      messageId: message._id,
      userId,
      emoji: emoji.trim(),
    });

    return {
      reaction,
      created: true,
      conversationId: message.conversationId,
    };
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    const reaction = await updateReaction(
      message._id,
      userId,
      emoji.trim()
    );

    return {
      reaction,
      created: false,
      conversationId: message.conversationId,
    };
  }
};

// Get paginated reactions belonging to a message
const getMessageReactionsService = async (
  messageId,
  userId,
  page = 1,
  limit = 20
) => {
  // Verify message access
  await validateMessageAccess(messageId, userId);

  // Validate pagination parameters
  if (
    !Number.isInteger(page) ||
    !Number.isInteger(limit) ||
    page < 1 ||
    limit < 1 ||
    limit > 100
  ) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      "Invalid pagination parameters"
    );
  }

  return await getMessageReactions(messageId, page, limit);
};

// Remove the current user's reaction
const removeReactionService = async (messageId, userId) => {
  const message = await validateMessageAccess(messageId, userId);

  const reaction = await deleteReaction(messageId, userId);

  if (!reaction) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Reaction not found");
  }

  return {
    reaction,
    conversationId: message.conversationId,
  };
};

export {
  addOrUpdateReactionService,
  getMessageReactionsService,
  removeReactionService,
};
