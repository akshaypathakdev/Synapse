import { randomUUID } from "node:crypto";
import path from "node:path";
const generateAvatarKey = (userId, file) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const fileId = randomUUID();

  return `avatars/${userId}/${fileId}${extension}`;
};

const generateMessageAttachmentKey = (conversationId, messageId, file) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const fileId = randomUUID();

  return `messages/${conversationId}/${messageId}/attachments/${fileId}${extension}`;
};

export { generateAvatarKey, generateMessageAttachmentKey };
