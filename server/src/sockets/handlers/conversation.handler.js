import {
    joinConversationRoom,
    leaveConversationRoom,
} from "../rooms/conversation.room.js";

import { CONVERSATION_EVENTS } from "../events/conversation.events.js";
import typingHandler from "./typing.handler.js";

const conversationHandler = (socket) => {

    // Initialize typing handler
    const { stopTyping } = typingHandler(socket);

    // Join conversation
    socket.on(CONVERSATION_EVENTS.JOIN, async (data, callback) => {
        try {
            const { conversationId } = data || {};

            await joinConversationRoom(socket, conversationId);

            callback?.({
                success: true,
                message: "Joined conversation successfully",
            });
        } catch (error) {
            callback?.({
                success: false,
                message: error.message,
            });
        }
    });

    // Leave conversation
    socket.on(CONVERSATION_EVENTS.LEAVE, async (data, callback) => {
        try {
            const { conversationId } = data || {};

            await leaveConversationRoom(socket, conversationId);

            // Automatically stop typing when leaving
            stopTyping(conversationId);

            callback?.({
                success: true,
                message: "Left conversation successfully",
            });
        } catch (error) {
            callback?.({
                success: false,
                message: error.message,
            });
        }
    });
};

export default conversationHandler;
