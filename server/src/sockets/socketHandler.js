import conversationHandler from "./handlers/conversation.handler.js";

const socketHandler = (io) => {
    io.on("connection", (socket) => { //listens for successful client connections

        const userId = socket.user._id.toString(); //Extracting the userId/RoomId

        socket.join(userId); // Join the user's personal room

        console.log(`User connected: ${userId}`);
        console.log(`Socket Id: ${socket.id}`);

        // Register conversation events
        conversationHandler(socket);

        // //Testing if personal room works
        // socket.on("test:personal-room", () => {
        //     io.to(userId).emit("test:personal-room:response", {
        //         message: "Hello from your personal room!",
        //         userId,
        //     });
        // });

        // Handle disconnection
        socket.on("disconnect", (reason) => { //listens for the termination of a socket connection.
            console.log(`User disconnected: ${userId}`);
            console.log(`Reason: ${reason}`);
            //reason parameter tells us why the connection was terminated 
            //such as transport close or client namespace disconnect.
        });
    });
};

export default socketHandler;

// # Socket
//1. A socket represents one active connection, not a user or a device
//2. Each socket has its own unique socket.id
//      - One user can have multiple active sockets
//      - Each socket belongs to one authenticated user

//---

// # Room
// A room is a logical group of socket connections. It can be thought of as a user with all its connected sockets
// Multiple sockets can join the same room, allowing us to broadcast events to all of them.
// In Synapse, each user's personal room is identified by their user ID.