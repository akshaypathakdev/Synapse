const generateConversationKey = (userId, participantId) => {
  return [userId.toString(), participantId.toString()].sort().join("_");
};

export { generateConversationKey };
