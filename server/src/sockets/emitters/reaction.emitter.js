import { REACTION_EVENTS } from "../events/reaction.events.js";
import { getConversationRoomId } from "../rooms/conversation.room.js";

// Emit a new or updated reaction to everyone in the conversation
const emitNewOrUpdatedReaction = (io, result) => {
    const roomId = getConversationRoomId(result.conversationId);

    io.to(roomId).emit(REACTION_EVENTS.UPDATED, result.reaction);
};

// Emit a removed reaction to everyone in the conversation
const emitRemovedReaction = (io, result, messageId, userId) => {
    const roomId = getConversationRoomId(result.conversationId);

    io.to(roomId).emit(REACTION_EVENTS.REMOVED, {
        messageId,
        userId,
        reactionId: result.reaction._id,
    });
};

export { emitNewOrUpdatedReaction, emitRemovedReaction };
