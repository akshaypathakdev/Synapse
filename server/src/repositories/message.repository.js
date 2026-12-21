import mongoose from "mongoose";
import { Message } from "../models/Message.model.js";
import { Conversation } from "../models/Conversation.model.js";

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


// Acknowledge that a recipient has received a message
const acknowledgeMessageDelivery = async (messageId, userId) => {

  // Find the message and ensure the connected user isn't its sender
  const message = await Message.findOne({
    _id: messageId,
    senderId: { $ne: userId },
  }).select("conversationId senderId deliveredAt");

  if (!message) return null;

  // Verify that the connected user belongs to this conversation
  const conversation = await Conversation.findOne({
    _id: message.conversationId,
    participants: userId,
  }).select("_id");

  if (!conversation) return null;

  // Avoid updating or emitting duplicate delivery notifications
  if (message.deliveredAt) {
    return {
      message,
      newlyDelivered: false,
    };
  }

  // Atomically set deliveredAt only if it hasn't been set already //ATOMICITY
  const updatedMessage = await Message.findOneAndUpdate(
    {
      _id: messageId,
      deliveredAt: null,
    },
    {
      $set: {
        deliveredAt: new Date(),
      },
    },
    {
      returnDocument: "after",
    }
  );

  // Another device may have acknowledged delivery simultaneously
  if (!updatedMessage) {
    return {
      message,
      newlyDelivered: false,
    };
  }

  //newlyDelivered because if Alice has two devices, both might acknowledge Bob's message. 
  // Only the first acknowledgement should trigger the delivery notification.

  return {
    message: updatedMessage,
    newlyDelivered: true,
  };
};


export {
  createMessage,
  getMessagesByConversation,
  getMessageById,
  updateMessage,
  softDeleteMessage,
  acknowledgeMessageDelivery
};
