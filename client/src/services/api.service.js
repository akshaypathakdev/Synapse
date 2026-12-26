import axios from "axios";
import { notifyAuthFailure } from "../features/auth/services/auth-events.js";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error = null) => {
    failedQueue.forEach((request) => {
        if (error) {
            request.reject(error);
        } else {
            request.resolve();
        }
    });

    failedQueue = [];
};

api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status !== 401 ||
            originalRequest._retry ||
            originalRequest.url?.includes("/users/refresh-token") ||
            originalRequest.url?.includes("/users/login")
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                failedQueue.push({ resolve, reject });
            }).then(() => api(originalRequest));
        }

        isRefreshing = true;

        try {
            await axios.post(
                `${import.meta.env.VITE_API_BASE_URL}/users/refresh-token`,
                {},
                { withCredentials: true },
            );

            processQueue();

            return api(originalRequest);
        } catch (refreshError) {
            processQueue(refreshError);
            notifyAuthFailure();

            return Promise.reject(refreshError);
        } finally {
            isRefreshing = false;
        }
    },
);

export { api };
