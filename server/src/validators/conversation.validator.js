import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.util.js";
import { HTTP_STATUS } from "../constants/constants.js";

// Validate last-read message request
const validateUpdateLastReadMessage = (req, res, next) => {
    const { conversationId } = req.params;
    const { messageId } = req.body;

    if (!mongoose.isValidObjectId(conversationId)) {
        throw new ApiError(
            HTTP_STATUS.BAD_REQUEST,
            "Invalid conversation ID."
        );
    }

    if (!mongoose.isValidObjectId(messageId)) {
        throw new ApiError(
            HTTP_STATUS.BAD_REQUEST,
            "Invalid message ID."
        );
    }

    next();
};

export { validateUpdateLastReadMessage };