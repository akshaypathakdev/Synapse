import mongoose from "mongoose";
import {
  findConversation,
  createConversation,
  getUserConversations,
  getConversationById,
  hideConversationForUser,
  restoreConversationForUser,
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

  // Return existing conversation if one already exists

  const existingConversation = await findConversation(userId, participantId);

  if (existingConversation) {
    // Restore conversation visibility for the requesting user
    const conversation = await restoreConversationForUser(
      existingConversation._id,
      userId
    );

    return {
      conversation,
      created: false,
    };
  }

  // Create a new conversation
  const conversation = await createConversation(
    [userId, participantId],
    userId
  );

  return { conversation, created: true };
};

const getUserConversationsService = async (userId) => {
  const conversations = await getUserConversations(userId);

  return conversations;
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

export {
  createConversationService,
  getUserConversationsService,
  getConversationByIdService,
  deleteConversationService,
};
