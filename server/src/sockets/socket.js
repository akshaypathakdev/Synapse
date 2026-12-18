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

  // // Detect low-level Engine.IO connections
  // io.engine.on("connection", (socket) => {
  //   console.log("Engine.IO connected:", socket.id);
  // });

  // Debug incoming Engine.IO connections
  io.engine.on("connection_error", (err) => {
    console.log("Socket Engine Error:", err.message);
    console.log("Error code:", err.code);
  });

  // Authenticate incoming connections
  io.use(socketAuth);

  // Register socket event handlers
  socketHandler(io);

  return io;
};

export default initializeSocket;