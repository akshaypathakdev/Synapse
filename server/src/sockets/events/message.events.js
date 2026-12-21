const MESSAGE_EVENTS = Object.freeze({
    NEW: "message:new",
    UPDATED: "message:updated",
    DELETED: "message:deleted",
    READ: "message:read",
    DELIVERY_ACK: "message:delivery:ack", // Client → Server
    DELIVERED: "message:delivered",      // Server → Client
});

export { MESSAGE_EVENTS };

// 1. Server sends message:new to the recipient.
// 2. Recipient's frontend receives it and emits message:delivery:ack with { messageId }.
// 3. Server validates the recipient and updates deliveredAt.
// 4. Server emits message:delivered to the sender's personal room.
