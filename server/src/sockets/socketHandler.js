import conversationHandler from "./handlers/conversation.handler.js";
import presenceHandler from "./handlers/presence.handler.js";

const socketHandler = (io) => {

    io.on("connection", (socket) => {

        // Register conversation events
        conversationHandler(socket);

        // Register presence events
        presenceHandler(io, socket);
    });
};

export default socketHandler;
