import { Server } from "socket.io";
import { ENV } from "../config/env.config.js";
import socketAuth from "./socketAuth.middleware.js";
import socketHandler from "./socketHandler.js";

const initializeSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: ENV.CLIENT_URL,
      credentials: true, //allows credentialed cross-origin communication, such as cookies.
      //we can't use * as the allowed origin, if you use credentials.
    },
  });

  // Authenticate incoming connections
  io.use(socketAuth);

  // Register socket event handlers
  socketHandler(io);

  return io;
};

export default initializeSocket;