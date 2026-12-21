import mongoose from "mongoose";
import {
  createMessage,
  getMessageById,
  getMessagesByConversation,
  updateMessage,
  softDeleteMessage,
} from "../repositories/message.repository.js";
import {
  getConversationById,
  updateConversationActivity,
} from "../repositories/conversation.repository.js";

import { ApiError } from "../utils/ApiError.util.js";
import { HTTP_STATUS } from "../constants/constants.js";

const createMessageService = async (userId, messageData) => {
  const { conversationId, content, attachments = [], replyTo } = messageData;

  // Validate conversation ID
  if (!mongoose.isValidObjectId(conversationId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid conversation ID");
  }

  // Verify that the user belongs to the conversation
  const conversation = await getConversationById(conversationId, userId);

  if (!conversation) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Conversation not found");
  }

  // Identify the recipient
  const recipientId = conversation.participants.find(
    (participant) => participant._id.toString() !== userId.toString()
  )._id;

  // Enforce the Version 1 attachment limit
  if (!Array.isArray(attachments) || attachments.length > 1) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      "A message can have only one attachment"
    );
  }

  // Validate reply reference, if provided
  if (replyTo) {
    if (!mongoose.isValidObjectId(replyTo)) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid reply message ID");
    }

    const replyMessage = await getMessageById(replyTo);

    if (
      !replyMessage ||
      replyMessage.deletedAt ||
      replyMessage.conversationId.toString() !== conversationId.toString()
    ) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid reply message");
    }
  }

  // Create the message
  const message = await createMessage({
    conversationId,
    senderId: userId,
    content,
    attachments,
    replyTo: replyTo || null,
  });

  // Update conversation activity
  await updateConversationActivity(conversationId);

  return {
    message,
    recipientId,
  };
};

const getConversationMessagesService = async (
  conversationId,
  userId,
  page = 1,
  limit = 20
) => {
  // Validate conversation ID
  if (!mongoose.isValidObjectId(conversationId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid conversation ID");
  }

  // Verify that the user belongs to the conversation
  const conversation = await getConversationById(conversationId, userId);

  if (!conversation) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Conversation not found");
  }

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

  // Fetch paginated messages
  const messages = await getMessagesByConversation(conversationId, page, limit);

  return messages;
};

const updateMessageService = async (messageId, userId, content) => {
  // Validate message ID
  if (!mongoose.isValidObjectId(messageId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid message ID");
  }

  // Find the message
  const message = await getMessageById(messageId);

  if (!message || message.deletedAt) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Message not found");
  }

  // Verify message ownership
  if (message.senderId.toString() !== userId.toString()) {
    throw new ApiError(
      HTTP_STATUS.FORBIDDEN,
      "You cannot edit another user's message"
    );
  }

  // Validate updated content
  if (typeof content !== "string") {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid message content");
  }

  if (!content.trim() && message.attachments.length === 0) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      "A message must contain text or an attachment"
    );
  }

  // Update message content
  const updatedMessage = await updateMessage(messageId, content);

  return updatedMessage;
};

const deleteMessageService = async (messageId, userId) => {
  // Validate message ID
  if (!mongoose.isValidObjectId(messageId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid message ID");
  }

  // Find the message
  const message = await getMessageById(messageId);

  if (!message || message.deletedAt) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Message not found");
  }

  // Verify message ownership
  if (message.senderId.toString() !== userId.toString()) {
    throw new ApiError(
      HTTP_STATUS.FORBIDDEN,
      "You cannot delete another user's message"
    );
  }

  // Soft-delete the message
  const deletedMessage = await softDeleteMessage(messageId);

  return deletedMessage;
};

export {
  createMessageService,
  getConversationMessagesService,
  updateMessageService,
  deleteMessageService,
};
