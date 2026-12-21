import mongoose from "mongoose";

import { getConversationRoomId } from "../rooms/conversation.room.js";
import { CONVERSATION_EVENTS } from "../events/conversation.events.js";

const typingHandler = (socket) => {

    // Track conversations where this socket is currently typing
    const activeTypingConversations = new Set();

    // Validate typing access
    const validateTypingAccess = (conversationId) => {
        if (!mongoose.isValidObjectId(conversationId)) return null;

        const roomId = getConversationRoomId(conversationId);

        if (!socket.rooms.has(roomId)) return null;

        return roomId;
    };

    // Stop typing and notify other participants
    const stopTyping = (conversationId) => {
        if (!activeTypingConversations.has(conversationId)) return;

        const roomId = getConversationRoomId(conversationId);

        socket.to(roomId).emit(CONVERSATION_EVENTS.TYPING_STOP, {
            conversationId,
            userId: socket.user._id,
        });

        activeTypingConversations.delete(conversationId);
    };

    // Typing started
    socket.on(CONVERSATION_EVENTS.TYPING_START, (data) => {
        const { conversationId } = data || {};

        const roomId = validateTypingAccess(conversationId);

        if (!roomId) return;

        // Avoid duplicate start events
        if (activeTypingConversations.has(conversationId)) return;

        activeTypingConversations.add(conversationId);

        socket.to(roomId).emit(CONVERSATION_EVENTS.TYPING_START, {
            conversationId,
            userId: socket.user._id,
        });
    });

    // Typing stopped
    socket.on(CONVERSATION_EVENTS.TYPING_STOP, (data) => {
        const { conversationId } = data || {};

        const roomId = validateTypingAccess(conversationId);

        if (!roomId) return;

        stopTyping(conversationId);
    });

    // Automatically stop typing when the socket disconnects
    socket.on("disconnecting", () => {
        for (const conversationId of activeTypingConversations) {
            stopTyping(conversationId);
        }
    });

    // Expose stopTyping so other handlers can use it
    return { stopTyping };
};

export default typingHandler;
