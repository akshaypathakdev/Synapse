import mongoose from "mongoose";
import {
  findOrCreateConversation,
  getUserConversations,
  getConversationById,
  hideConversationForUser,
  updateLastReadMessage,
  getUnreadMessageCount
} from "../repositories/conversation.repository.js";
import { getUserById } from "../repositories/user.repository.js";
import { ApiError } from "../utils/ApiError.util.js";
import { HTTP_STATUS } from "../constants/constants.js";

const createConversationService = async (userId, participantId) => {
  // Validate participant ID
  if (!mongoose.isValidObjectId(participantId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid participant ID");
  }

  // Prevent creating a conversation with yourself
  if (userId.toString() === participantId.toString()) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      "You cannot create a conversation with yourself"
    );
  }

  // Check whether the participant exists
  await getUserById(participantId);

  // Find an existing conversation or create a new one
  const result = await findOrCreateConversation(userId, participantId);

  return result;
};

const getUserConversationsService = async (userId) => {
  const conversations = await getUserConversations(userId);

  const updatedDocs = await Promise.all(
    conversations.docs.map(async (conversation) => {
      const unreadCount = await getUnreadMessageCount(
        conversation._id,
        userId
      );

      return {
        ...conversation,
        unreadCount,
      };
    })
  );

  return {
    ...conversations,
    docs: updatedDocs,
  };
};

const getConversationByIdService = async (conversationId, userId) => {
  // Validate conversation ID
  if (!mongoose.isValidObjectId(conversationId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid conversation ID");
  }

  // Find conversation
  const conversation = await getConversationById(conversationId, userId);

  if (!conversation) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Conversation not found");
  }

  // Verify user participation
  const isParticipant = conversation.participants.some(
    (participant) => participant._id.toString() === userId.toString()
  );

  if (!isParticipant) {
    throw new ApiError(
      HTTP_STATUS.FORBIDDEN,
      "You are not a participant of this conversation"
    );
  }

  return conversation;
};

const deleteConversationService = async (conversationId, userId) => {
  if (!mongoose.isValidObjectId(conversationId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid conversation ID");
  }

  const conversation = await hideConversationForUser(conversationId, userId);

  if (!conversation) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Conversation not found");
  }

  return conversation;
};

// Update the last-read message of a conversation
const updateLastReadMessageService = async (
  conversationId,
  userId,
  messageId
) => {
  const conversation = await updateLastReadMessage(
    conversationId,
    userId,
    messageId
  );

  if (!conversation) {
    throw new ApiError(
      HTTP_STATUS.NOT_FOUND,
      "Conversation or message not found."
    );
  }

  return conversation;
};

// Get unread message count for a conversation
const getUnreadMessageCountService = async (conversationId, userId) => {
  const unreadCount = await getUnreadMessageCount(
    conversationId,
    userId
  );

  return unreadCount;
};

export {
  createConversationService,
  getUserConversationsService,
  getConversationByIdService,
  deleteConversationService,
  updateLastReadMessageService,
  getUnreadMessageCount
};
