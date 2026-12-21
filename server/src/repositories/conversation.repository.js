import { Conversation } from "../models/Conversation.model.js";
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


export {
  findOrCreateConversation,
  getUserConversations,
  getConversationById,
  hideConversationForUser,
  updateConversationActivity,
  getUserConversationParticipantIds
};
