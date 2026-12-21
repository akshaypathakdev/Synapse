import conversationHandler from "./handlers/conversation.handler.js";
import presenceHandler from "./handlers/presence.handler.js";
import deliveryHandler from "./handlers/delivery.handler.js";

const socketHandler = (io) => {

    io.on("connection", (socket) => {

        // Register conversation events
        conversationHandler(socket);

        // Register presence events
        presenceHandler(io, socket);

        // Register delivery events
        deliveryHandler(io, socket);
    });
};

export default socketHandler;
