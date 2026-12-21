import { PRESENCE_EVENTS } from "../events/presence.events.js";
import {
    getUserConversationParticipantIds,
} from "../../repositories/conversation.repository.js";

const presenceHandler = async (io, socket) => {

    const userId = socket.user._id.toString();

    // Check whether this user already has another active connection
    const existingConnections =
        io.sockets.adapter.rooms.get(userId)?.size ?? 0;

    // Store user ID on the socket
    socket.data.userId = userId;

    // Join user's personal room
    socket.join(userId);

    console.log(`User connected: ${userId}`);
    console.log(`Socket Id: ${socket.id}`);

    // Notify others only when this is the user's first connection
    if (existingConnections === 0) {
        socket.broadcast.emit(PRESENCE_EVENTS.ONLINE, {
            userId,
        });
    }

    // Get IDs of users with whom this user has visible conversations
    const participantIds =
        await getUserConversationParticipantIds(userId);

    // Filter participants who are currently online
    const onlineUsers = participantIds.filter((participantId) =>
        io.sockets.adapter.rooms.has(participantId)
    );

    // Send initial online users snapshot to the newly connected socket
    socket.emit(PRESENCE_EVENTS.INITIAL, {
        onlineUsers,
    });

    // Handle disconnection
    socket.on("disconnect", (reason) => {

        console.log(`User disconnected: ${userId}`);
        console.log(`Reason: ${reason}`);

        // Check whether this user has any other active sockets
        const userRoom = io.sockets.adapter.rooms.get(userId);

        // Notify others only when the last socket disconnects
        if (!userRoom || userRoom.size === 0) {
            socket.broadcast.emit(PRESENCE_EVENTS.OFFLINE, {
                userId,
            });
        }
    });
};

export default presenceHandler;
