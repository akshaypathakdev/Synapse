import { Reaction } from "../models/Reaction.model.js";
import mongoose from "mongoose";

// Add a reaction to a message
const createReaction = async (reactionData) => {
  return await Reaction.create(reactionData);
};

// Update an existing reaction
const updateReaction = async (messageId, userId, emoji) => {
  return await Reaction.findOneAndUpdate(
    { messageId, userId },
    { $set: { emoji } },
    {
      returnDocument: 'after',
      runValidators: true,
      upsert: false,
    }
  );
};

// Get paginated reactions belonging to a message
const getMessageReactions = async (messageId, page = 1, limit = 20) => {
  // Build an aggregation pipeline to find and sort message reactions
  const aggregate = Reaction.aggregate([
    {
      $match: { messageId: new mongoose.Types.ObjectId(messageId) },
    },
    {
      $sort: { createdAt: 1, _id: 1 },
    },
  ]);

  console.log(aggregate);

  // Execute the aggregation with pagination
  const result = await Reaction.aggregatePaginate(aggregate, {
    page,
    limit,
  });

  // Populate user information for the retrieved reactions
  await Reaction.populate(result.docs, {
    path: "userId",
    select: "fullName username avatar",
  });

  return result;
};

// Remove a user's reaction
const deleteReaction = async (messageId, userId) => {
  return await Reaction.findOneAndDelete({
    messageId,
    userId,
  });
};

export { createReaction, updateReaction, getMessageReactions, deleteReaction };
