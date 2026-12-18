import { getConversationByIdService } from "../../services/conversation.service.js";

// Generate conversation room ID
const getConversationRoomId = (conversationId) => {
    return `conversation:${conversationId}`;
};

// Join a conversation room
const joinConversationRoom = async (socket, conversationId) => {
    const userId = socket.user._id;

    // Verify that the user belongs to this conversation
    await getConversationByIdService(conversationId, userId);

    // Generate room ID
    const roomId = getConversationRoomId(conversationId);

    // Join the room
    await socket.join(roomId);

    return roomId;
};

// Leave a conversation room
const leaveConversationRoom = async (socket, conversationId) => {
    const roomId = getConversationRoomId(conversationId);

    await socket.leave(roomId);

    return roomId;
};

export {
    getConversationRoomId,
    joinConversationRoom,
    leaveConversationRoom,
};

/*
 * CONVERSATION ROOMS
 *
 * IDEA:
 * We can create custom rooms in Socket.IO to group sockets
 * that belong to different users but are participating in
 * the same conversation.
 *
 * HOW IT WORKS:
 *
 * 1. Every conversation has a unique conversationId.
 *
 * 2. We use this ID to identify a Socket.IO room.
 *    Example: conversation:123
 *
 * 3. When a user opens a conversation, their socket can
 *    join the corresponding conversation room.
 *
 * 4. Since a user can have multiple active socket connections
 *    (multiple browser tabs, devices, etc.), each socket can
 *    independently join the same conversation room.
 *
 * 5. Similarly, sockets belonging to another participant
 *    can join that same room.
 *
 * 6. Now, sockets belonging to different users are grouped
 *    together inside one logical room.
 *
 * 7. When we emit an event to that room, every socket
 *    currently inside it receives the event.
 *
 * IMPORTANT:
 *
 * - Rooms group SOCKETS, not users.
 * - A socket can join multiple rooms.
 * - A user can have multiple sockets.
 * - A room can contain multiple sockets belonging to
 *   multiple users.
 *
 * BENEFIT:
 *
 * We don't need to manually track individual socket IDs
 * to send an event to all participants of a conversation.
 *
 * We simply emit the event to the conversation room:
 *
 * io.to(`conversation:${conversationId}`).emit(
 *   "message:new",
 *   message
 * );
 */