import { api } from "../../../services/api.service";

const AUTH_ENDPOINTS = {
    REGISTER: "/users/register",
    LOGIN: "/users/login",
    LOGOUT: "/users/logout",
    REFRESH_TOKEN: "/users/refresh-token",
    CURRENT_USER: "/users/current-user",
};

// Register a new user
const register = async (userData) => {
    const response = await api.post(AUTH_ENDPOINTS.REGISTER, userData);

    return response.data;
};

// Login an existing user
const login = async (credentials) => {
    const response = await api.post(AUTH_ENDPOINTS.LOGIN, credentials);

    return response.data;
};

// Logout the current user
const logout = async () => {
    const response = await api.post(AUTH_ENDPOINTS.LOGOUT);

    return response.data;
};

// Refresh access token
const refreshToken = async () => {
    const response = await api.post(AUTH_ENDPOINTS.REFRESH_TOKEN);

    return response.data;
};

// Fetch currently authenticated user
const getCurrentUser = async () => {
    const response = await api.get(AUTH_ENDPOINTS.CURRENT_USER);

    return response.data;
};

export const authService = {
    register,
    login,
    logout,
    refreshToken,
    getCurrentUser,
};
