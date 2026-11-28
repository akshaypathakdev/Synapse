export const USER_ROLES = {
  ADMIN: "admin",
  MEMBER: "member",
};

export const DB_NAME = "synapseDB";

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,

  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,

  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

export const SOCKET_EVENTS = {
  CONNECTION: "connection",
  DISCONNECT: "disconnect",

  MESSAGE_SEND: "message:send",
  MESSAGE_RECEIVED: "message:received",

  TYPING_START: "typing:start",
  TYPING_STOP: "typing:stop",
};

export const DB_COLLECTIONS = {
  USERS: "users",
  CONVERSATIONS: "conversations",
  MESSAGES: "messages",
};

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

export const AI_CONFIG = {
  SUMMARY_MAX_TOKENS: 500,
};
