import { Conversation } from "../models/Conversation.model.js";

const findConversation = async (userId, participantId) => {
  return await Conversation.findOne({
    participants: {
      $all: [userId, participantId], //finds the existing private convo between two users
      $size: 2,
    },
  });
};

const createConversation = async (participants, createdBy) => {
  return await Conversation.create({
    participants,
    createdBy,
  });
};

const getUserConversations = async (userId) => {
  return await Conversation.find({
    participants: userId,
    deletedFor: { $ne: userId },
  })
    .populate("participants", "fullName username avatar")
    .sort({ updatedAt: -1 });
};

const getConversationById = async (conversationId, userId) => {
  return await Conversation.findOne({
    _id: conversationId,
    participants: userId,
    deletedFor: { $ne: userId },
  }).populate("participants", "fullName username avatar");
};

const hideConversationForUser = async (conversationId, userId) => {
  return await Conversation.findOneAndUpdate(
    {
      _id: conversationId,
      participants: userId,
    },
    {
      $addToSet: { deletedFor: userId },
    },
    { new: true }
  );
};

const restoreConversationForUser = async (conversationId, userId) => {
  return await Conversation.findByIdAndUpdate(
    conversationId,
    {
      $pull: { deletedFor: userId },
    },
    { new: true }
  );
};

export {
  findConversation,
  createConversation,
  getUserConversations,
  getConversationById,
  hideConversationForUser,
  restoreConversationForUser,
};
