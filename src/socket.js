export function initSocket(io) {
  io.on("connection", (socket) => {
    const { userId } = socket.handshake.query;
    if (userId) socket.join(`user:${userId}`);
    socket.on("conversation:join", ({ conversationId }) => {
      if (conversationId) socket.join(`${conversationId}`);
    });
    socket.on("conversation:leave", ({ conversationId }) => {
      if (conversationId) socket.leave(`${conversationId}`);
    });
  });
}
