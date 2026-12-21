import {
  addOrUpdateReactionService,
  getMessageReactionsService,
  removeReactionService,
} from "../services/reaction.service.js";
import { ApiResponse } from "../utils/ApiResponse.util.js";
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { HTTP_STATUS } from "../constants/constants.js";
import { emitNewOrUpdatedReaction, emitRemovedReaction } from "../sockets/emitters/reaction.emitter.js";

// Add or update a reaction
const addOrUpdateReaction = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { messageId } = req.params;
  const { emoji } = req.body;

  const result = await addOrUpdateReactionService(messageId, userId, emoji);

  const io = req.app.get("io");

  if (io) emitNewOrUpdatedReaction(io, result);

  const statusCode = result.created ? HTTP_STATUS.CREATED : HTTP_STATUS.OK;

  return res.status(statusCode).json(
    new ApiResponse(
      statusCode,
      result.reaction,
      result.created
        ? "Reaction added successfully"
        : "Reaction updated successfully"
    )
  );
});

// Get paginated reactions for a message
const getMessageReactions = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { messageId } = req.params;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;

  const reactions = await getMessageReactionsService(
    messageId,
    userId,
    page,
    limit
  );

  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(
        HTTP_STATUS.OK,
        reactions,
        "Reactions fetched successfully"
      )
    );
});

// Remove the current user's reaction
const removeReaction = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { messageId } = req.params;

  const result = await removeReactionService(messageId, userId);

  const io = req.app.get("io");

  if (io) emitRemovedReaction(io, result, messageId, userId);

  return res.status(HTTP_STATUS.OK).json(
    new ApiResponse(
      HTTP_STATUS.OK,
      result.reaction,
      "Reaction removed successfully"
    )
  );
});

export { addOrUpdateReaction, getMessageReactions, removeReaction };
