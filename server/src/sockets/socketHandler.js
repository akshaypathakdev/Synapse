const socketHandler = (io) => {
    io.on("connection", (socket) => { //listens for successful client connections
        console.log(`User connected: ${socket.user._id}`);
        console.log(`Socket Id: ${socket.id}`);

        // Handle disconnection
        socket.on("disconnect", (reason) => { //listens for the termination of a socket connection.
            console.log(`User disconnected: ${socket.user._id}`);
            console.log(`Reason: ${reason}`);
            //reason parameter tells us why the connection was terminated 
            //such as transport close or client namespace disconnect.
        });
    });
};

export default socketHandler;

//1. A socket represents one active connection, not a user or a device
//2. Each socket has its own unique socket.id
//      - One user can have multiple active sockets
//      - Each socket belongs to one authenticated user