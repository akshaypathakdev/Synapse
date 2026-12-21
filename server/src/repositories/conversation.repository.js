import { Conversation } from "../models/Conversation.model.js";
import { Message } from "../models/Message.model.js";
import { generateConversationKey } from "../utils/conversationKey.util.js";
import mongoose from "mongoose";

// Algorithm for findOrCreateConversation
// 1. generate a canonical conversation key from both participant IDs
// 2. sort participant IDs maintaining a consistent order
// 3. perform an atomic upsert using the conversation key
//    a. If the conversation doesn't exist, create it.
//    b. If it exists, restore the requesting user's visibility.
// 4. if a duplicate-key error occurs due to concurrent creation,
//    update the existing conversation instead
// 5. retrieve the conversation document
// 6. return the conversation along with its creation status.
const findOrCreateConversation = async (userId, participantId) => {
  const conversationKey = generateConversationKey(userId, participantId);

  const participants = [userId, participantId].sort(
    (a, b) => a.toString().localeCompare(b.toString())
    // a.toString() converts the first ObjectId into a string.
    // b.toString() converts the second ObjectId into a string.
    // localeCompare() compares the two strings:
    // - Negative value → a comes first.
    // - Positive value → b comes first.
    // - 0 → both are equal.
  );

  let result;

  try {
    result = await Conversation.updateOne(
      { conversationKey }, //search for a conversation with this key
      {
        $setOnInsert: {
          //add the fields only when a new document is inserted else remain unchanged
          participants,
          conversationKey,
          createdBy: userId,
        },
        $pull: {
          // remove userId from the deletedFor array
          deletedFor: userId,
        },
      },
      {
        upsert: true,
        // if a matching conversation exists -> update it.
        // no matching conversation exists -> insert a new one using $setOnInsert
      }
    );
  } catch (error) {
    if (error.code !== 11000) {
      // if not a duplicate key error
      throw error;
    }

    result = await Conversation.updateOne(
      { conversationKey },
      { $pull: { deletedFor: userId } }
    );
  }

  const conversation = await Conversation.findOne({ conversationKey });

  return {
    conversation,
    created: result.upsertedCount === 1,
  };
};

// Get paginated conversations belonging to a user
const getUserConversations = async (userId, page = 1, limit = 20) => {
  // Build an aggregation pipeline to find and sort user conversations
  const aggregate = Conversation.aggregate([
    {
      $match: {
        participants: new mongoose.Types.ObjectId(userId),
        deletedFor: { $ne: new mongoose.Types.ObjectId(userId) },
      },
    },
    {
      $sort: { updatedAt: -1, _id: -1 },
    },
  ]);

  // Execute the aggregation with pagination
  const result = await Conversation.aggregatePaginate(aggregate, {
    page,
    limit,
  });

  // Populate participant information
  await Conversation.populate(result.docs, {
    path: "participants",
    select: "fullName username avatar",
  });

  return result;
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
    { returnDocument: "after" }
  );
};

// Update conversation activity and restore visibility for the recipient
const updateConversationActivity = async (conversationId, senderId) => {
  return await Conversation.findByIdAndUpdate(
    conversationId,
    {
      $set: { updatedAt: new Date() },
      $pull: { deletedFor: { $in: [] } },
    },
    { returnDocument: "after" }
  );
};


const getUserConversationParticipantIds = async (userId) => {
  const conversations = await Conversation.find({
    participants: userId,
    deletedFor: { $ne: userId },
  })
    .select("participants")
    .lean();

  return [
    ...new Set(
      conversations
        .flatMap((conversation) => conversation.participants)
        .map((participantId) => participantId.toString())
        .filter((participantId) => participantId !== userId.toString())
    ),
  ];
};

// Update a user's last-read message in a conversation
const updateLastReadMessage = async (conversationId, userId, messageId) => {

  // Verify that the message exists and belongs to the conversation
  const message = await Message.findOne({
    _id: messageId,
    conversationId,
  }).select("createdAt");

  if (!message) return null;

  // Find the conversation and verify that the user is a participant
  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: userId,
  });

  if (!conversation) return null;

  // Find the existing read status belonging to the current user
  const readStatus = conversation.readStatus.find(
    (status) => status.userId.toString() === userId.toString()
  );

  // Check whether the requested message is newer than the current read position
  if (readStatus?.lastReadAt && readStatus?.lastReadMessageId) {

    const currentReadTime = new Date(readStatus.lastReadAt).getTime();
    const newReadTime = new Date(message.createdAt).getTime();

    // Compare timestamps first, then ObjectIds when timestamps are identical
    const isOlderMessage =
      newReadTime < currentReadTime ||
      (newReadTime === currentReadTime &&
        messageId.toString() <= readStatus.lastReadMessageId.toString());

    // Prevent the read position from moving backwards
    if (isOlderMessage) return conversation;
  }

  // Update the existing read status if one exists
  if (readStatus) {
    readStatus.lastReadMessageId = messageId;
    readStatus.lastReadAt = message.createdAt;
  } else {

    // Create a new read status for this participant
    conversation.readStatus.push({
      userId,
      lastReadMessageId: messageId,
      lastReadAt: message.createdAt,
    });
  }

  // Persist the updated read position
  await conversation.save();

  return conversation;
};

// Get unread message count for a user in a conversation
const getUnreadMessageCount = async (conversationId, userId) => {

  // Find the conversation and retrieve its read status
  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: userId,
  }).select("readStatus");

  // If the conversation doesn't exist or the user isn't a participant
  if (!conversation) return 0;

  // Find the read status belonging to the current user
  const readStatus = conversation.readStatus.find(
    (status) => status.userId.toString() === userId.toString()
  );

  // Build a query to find unread incoming messages
  const query = {
    conversationId, // Only messages belonging to this conversation
    senderId: { $ne: userId }, // Exclude messages sent by the current user
    deletedAt: null, // Exclude deleted messages
  };

  // If the user has already read at least one message
  if (readStatus?.lastReadAt && readStatus?.lastReadMessageId) {

    // Find messages that appear after the last-read message
    query.$or = [
      // Messages created after the last-read timestamp
      { createdAt: { $gt: readStatus.lastReadAt } },

      // Messages with the same timestamp but a greater ObjectId
      // This handles multiple messages having identical timestamps
      {
        createdAt: readStatus.lastReadAt,
        _id: { $gt: readStatus.lastReadMessageId },
      },
    ];
  }

  // Count all messages matching the unread-message conditions
  return await Message.countDocuments(query);
};

export {
  findOrCreateConversation,
  getUserConversations,
  getConversationById,
  hideConversationForUser,
  updateConversationActivity,
  getUserConversationParticipantIds,
  updateLastReadMessage,
  getUnreadMessageCount
};
