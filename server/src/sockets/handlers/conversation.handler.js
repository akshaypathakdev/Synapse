import {
    joinConversationRoom,
    leaveConversationRoom,
} from "../rooms/conversation.room.js";
import { CONVERSATION_EVENTS } from "../events/conversation.events.js";

const conversationHandler = (socket) => {

    // Join a conversation room
    socket.on(CONVERSATION_EVENTS.JOIN, async ({ conversationId }, callback) => {
        try {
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

    // Leave a conversation room
    socket.on(CONVERSATION_EVENTS.LEAVE, async ({ conversationId }, callback) => {
        try {
            await leaveConversationRoom(socket, conversationId);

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