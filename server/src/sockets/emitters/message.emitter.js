import { MESSAGE_EVENTS } from "../events/message.events.js";
import { getConversationRoomId } from "../rooms/conversation.room.js";

// Emit a new message to everyone in the conversation room
const emitNewMessage = (io, message) => {
    const roomId = getConversationRoomId(message.conversationId);

    // To fetch a room of roomId
    // const room = io.sockets.adapter.rooms.get(roomId);

    io.to(roomId).emit(MESSAGE_EVENTS.NEW, message);
};

// Emit a updated message to everyone in the conversation room
const emitUpdateMessage = (io, message) => {
    const roomId = getConversationRoomId(message.conversationId);
    io.to(roomId).emit(
        MESSAGE_EVENTS.UPDATED,
        message
    );
}

// Emit a deleted message to everyone in the conversation room
const emitDeleteMessage = (io, message) => {
    const roomId = getConversationRoomId(message.conversationId);

    io.to(roomId).emit(
        MESSAGE_EVENTS.DELETED,
        {
            messageId: message._id,
            conversationId: message.conversationId,
            deletedAt: message.deletedAt

        }
    );
}

const emitMessageRead = (io, result, conversationId, userId) => {
    const readStatus = result.readStatus.find(
        (status) => status.userId.toString() === userId.toString()
    );

    const roomId = getConversationRoomId(conversationId);

    io.to(roomId).emit(MESSAGE_EVENTS.READ, {
        conversationId,
        userId,
        lastReadMessageId: readStatus.lastReadMessageId,
        lastReadAt: readStatus.lastReadAt,
    });
};

export {
    emitNewMessage,
    emitUpdateMessage,
    emitDeleteMessage,
    emitMessageRead
};