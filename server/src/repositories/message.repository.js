import mongoose from "mongoose";
import { Message } from "../models/Message.model.js";

// Create a new message
const createMessage = async (messageData) => {
  const message = await Message.create(messageData);

  return await Message.findById(message._id)
    .populate("senderId", "fullName username avatar");
};

// Get messages belonging to a conversation
const getMessagesByConversation = async (
  conversationId,
  page = 1,
  limit = 20
) => {
  // Convert conversation ID string into ObjectId
  const objectId = new mongoose.Types.ObjectId(conversationId);

  // Build an aggregation pipeline to find and sort conversation messages
  const aggregate = Message.aggregate([
    {
      $match: {
        conversationId: objectId,
        deletedAt: null,
      },
    },
    {
      $sort: { createdAt: -1, _id: -1 },
    },
  ]);

  // Execute the aggregation with pagination
  const result = await Message.aggregatePaginate(aggregate, {
    page,
    limit,
  });

  // Populate sender information for the retrieved messages
  await Message.populate(result.docs, {
    path: "senderId",
    select: "fullName username avatar",
  });

  return result;
};

// Get a particular message
const getMessageById = async (messageId) => {
  return await Message.findById(messageId);
};

// Update message content
const updateMessage = async (messageId, content) => {
  return await Message.findOneAndUpdate(
    {
      _id: messageId,
      deletedAt: null,
    },
    {
      $set: {
        content,
        editedAt: new Date(),
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  ).populate("senderId", "fullName username avatar");;
};

// Soft-delete a message
const softDeleteMessage = async (messageId) => {
  return await Message.findOneAndUpdate(
    {
      _id: messageId,
      deletedAt: null,
    },
    {
      $set: {
        deletedAt: new Date(),
      },
    },
    { returnDocument: "after" }
  );
};

export {
  createMessage,
  getMessagesByConversation,
  getMessageById,
  updateMessage,
  softDeleteMessage,
};
