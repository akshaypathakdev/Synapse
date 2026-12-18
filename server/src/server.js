import http from "node:http";
import app from "./app.js";
import { ENV } from "./config/env.config.js";
import connectDB from "./config/db.config.js";
import initializeSocket from "./sockets/socket.js";

const port = ENV.PORT;

const httpServer = http.createServer(app);

//attach socket.io to the existing HTTP server
const io = initializeSocket(httpServer);

//we set the io to application level so now we can use it anywhere in our application code without importing
app.set("io", io);
const startServer = async () => {
  try {
    await connectDB();

    httpServer.on("error", (error) => {
      console.error("ERR: ", error);
      throw error;
    });

    httpServer.listen(port, () => {
      console.log(`Server listening at http://localhost:${port}`);
    });
  } catch (err) {
    console.error(`MONGODB Connection Failed!! - ${err}`);
  }
};

startServer();
