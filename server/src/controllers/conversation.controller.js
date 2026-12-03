import {
  createConversationService,
  getConversationByIdService,
  getUserConversationsService,
  deleteConversationService,
} from "../services/conversation.service.js";
import { ApiResponse } from "../utils/ApiResponse.util.js";
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { HTTP_STATUS } from "../constants/constants.js";

const createConversation = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { participantId } = req.body;

  const { conversation, created } = await createConversationService(
    userId,
    participantId
  );

  return res
    .status(created ? HTTP_STATUS.CREATED : HTTP_STATUS.OK)
    .json(
      new ApiResponse(
        created ? HTTP_STATUS.CREATED : HTTP_STATUS.OK,
        conversation,
        "Conversation created successfully"
      )
    );
});

// Get paginated conversations belonging to the current user
const getUserConversations = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;

  const conversations = await getUserConversationsService(userId, page, limit);

  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(
        HTTP_STATUS.OK,
        conversations,
        "Conversations fetched successfully"
      )
    );
});

const getConversationById = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { conversationId } = req.params;

  const conversation = await getConversationByIdService(conversationId, userId);

  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(
        HTTP_STATUS.OK,
        conversation,
        "Conversation fetched successfully"
      )
    );
});

const deleteConversation = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { conversationId } = req.params;

  await deleteConversationService(conversationId, userId);

  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(HTTP_STATUS.OK, null, "Conversation deleted successfully")
    );
});

export {
  createConversation,
  getUserConversations,
  getConversationById,
  deleteConversation,
};
