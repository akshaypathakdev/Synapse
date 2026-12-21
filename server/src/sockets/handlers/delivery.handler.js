import mongoose from "mongoose";

import { MESSAGE_EVENTS } from "../events/message.events.js";
import {
    acknowledgeMessageDelivery,
} from "../../repositories/message.repository.js";

const deliveryHandler = (io, socket) => {

    // Listen for delivery acknowledgement from the recipient
    socket.on(MESSAGE_EVENTS.DELIVERY_ACK, async (data, callback) => {
        try {
            const { messageId } = data || {};

            // Validate the message ID
            if (!mongoose.isValidObjectId(messageId)) {
                throw new Error("Invalid message ID.");
            }

            // Verify and persist message delivery
            const result = await acknowledgeMessageDelivery(
                messageId,
                socket.user._id
            );

            if (!result) {
                throw new Error("Message not found or delivery not authorized.");
            }

            const { message, newlyDelivered } = result;

            // Notify the sender only when delivery is acknowledged for the first time
            if (newlyDelivered) {
                io.to(message.senderId.toString()).emit(
                    MESSAGE_EVENTS.DELIVERED,
                    {
                        messageId: message._id,
                        conversationId: message.conversationId,
                        deliveredAt: message.deliveredAt,
                    }
                );
            }

            callback?.({
                success: true,
                message: "Message delivery acknowledged.",
            });

        } catch (error) {
            callback?.({
                success: false,
                message: error.message,
            });
        }
    });
};

export default deliveryHandler;
