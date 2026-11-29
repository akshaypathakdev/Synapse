import { ENV } from "./env.config.js";

export const options = {
  httpOnly: true,
  secure: ENV.NODE_ENV === "production",
  sameSite: ENV.NODE_ENV === "production" ? "none" : "lax",
};

export function refreshTokenOptions(rememberMe) {
  return {
    ...options,
    maxAge: rememberMe
      ? 10 * 24 * 60 * 60 * 1000 // 10 days
      : 1 * 24 * 60 * 60 * 1000, // 1 day
  };
}
