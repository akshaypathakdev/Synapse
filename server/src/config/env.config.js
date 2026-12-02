export const ENV = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: process.env.PORT || 8080,

  DB_URI: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/",
  DB_NAME: process.env.DB_NAME,

  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
  JWT_ACCESS_EXPIRY: process.env.JWT_ACCESS_EXPIRY || "15m",

  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_REFRESH_SHORT_EXPIRY: process.env.JWT_REFRESH_SHORT_EXPIRY || "10d",
  JWT_REFRESH_LONG_EXPIRY: process.env.JWT_REFRESH_LONG_EXPIRY || "1d",

  B2_BUCKET_NAME: process.env.B2_BUCKET_NAME,
  B2_KEY_ID: process.env.B2_KEY_ID,
  B2_KEY_NAME: process.env.B2_KEY_NAME,
  B2_APPLICATION_KEY: process.env.B2_APPLICATION_KEY,
  B2_ENDPOINT: process.env.B2_ENDPOINT,
  B2_REGION: process.env.B2_REGION,

  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173/",

  AI_API_KEY: process.env.AI_API_KEY,
  AI_MODEL: process.env.AI_MODEL,
};
