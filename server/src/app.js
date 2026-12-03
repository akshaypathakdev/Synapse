import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";
import { HTTP_STATUS } from "./constants/constants.js";
import { ENV } from "./config/env.config.js";

const app = express();

app.use(
  cors({
    origin: ENV.CLIENT_URL,
    credentials: true,
    maxAge: 600,
  })
);

app.use(express.json({ limit: "32kb" }));
app.use(express.urlencoded({ extended: true, limit: "32kb" }));
app.use(express.static("public"));
app.use(cookieParser());

app.get("/health", (req, res) => {
  //console.log("Health check is called!")
  res.status(HTTP_STATUS.OK).json({
    status: "OK",
    service: "Synapse API",
    timestamp: new Date().toISOString(),
  });
});

app.get("/health/cron", (req, res) => {
  console.log("/health/cron is called!");
  res.status(HTTP_STATUS.OK).json({
    status: "OK",
    service: "Synapse API",
    timestamp: new Date().toISOString(),
  });
});

import userRouter from "./routes/user.routes.js";
import conversationRouter from "./routes/conversation.routes.js";
import messageRouter from "./routes/message.routes.js";
import reactionRouter from "./routes/reaction.routes.js";

//routes declaration
app.use("/api/v1/users", userRouter);
app.use("/api/v1/conversations", conversationRouter);
app.use("/api/v1/messages", messageRouter);
app.use("/api/v1/reactions", reactionRouter);

app.use(errorHandler);

export default app;
