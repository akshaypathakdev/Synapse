import jwt from "jsonwebtoken";
import { parse } from "cookie";

import { ENV } from "../config/env.config.js";
import { User } from "../models/User.model.js";

const socketAuth = async (socket, next) => {
    try {
        // Extract access token from handshake cookies
        const cookies = parse(socket.handshake.headers.cookie || "");
        const token = cookies.accessToken;

        if (!token) {
            throw new Error("Unauthorized request!");
        }

        // Verify JWT
        const decodedToken = jwt.verify(token, ENV.JWT_ACCESS_SECRET);

        // Find authenticated user
        const user = await User.findById(decodedToken?._id).select(
            "-password -refreshToken"
        );

        if (!user) {
            throw new Error("Invalid or expired access token");
        }

        // Validate session version
        if (decodedToken.sessionVersion !== user.sessionVersion) {
            throw new Error("Session expired. Please login again.");
        }

        // Attach authenticated user to socket
        socket.user = user;

        next();
    } catch (error) {
        console.error("Socket Authentication Error:", error);
        next(new Error(error?.message || "Authentication failed"));
    }
};

export default socketAuth;
