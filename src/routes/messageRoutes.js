import express from "express";
import { Conversation } from "../models/Conversation.js";
import { Message } from "../models/Message.js";

const router = express.Router();

const viewFor = (c, userId) => {
  const me = c.participants.find((p) => p.userId === userId);
  const peer = c.participants.find((p) => p.userId !== userId);
  return {
    _id: c._id,
    participants: c.participants,
    me,
    peer,
    lastMessage: c.lastMessage,
    updatedAt: c.updatedAt,
    createdAt: c.createdAt,
  };
};

router.get("/:conversationId", async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const { userId } = req.query;
    const msgs = await Message.find({ conversationId }).sort({ createdAt: 1 });
    const withDirection = msgs.map((m) => ({
      _id: m._id,
      conversationId: m.conversationId,
      sender: m.sender,
      receiver: m.receiver,
      text: m.text,
      createdAt: m.createdAt,
      updatedAt: m.updatedAt,
      direction: userId
        ? m.sender.userId === userId
          ? "outgoing"
          : "incoming"
        : undefined,
    }));
    res.json(withDirection);
  } catch (e) {
    next(e);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { conversationId, sender, text } = req.body;
    if (!conversationId || !sender?.userId || !text) {
      return res
        .status(400)
        .json({ message: "conversationId, sender.userId, text required" });
    }

    const convo = await Conversation.findById(conversationId);
    if (!convo)
      return res.status(404).json({ message: "conversation not found" });

    const receiver = convo.participants.find((p) => p.userId !== sender.userId);
    if (!receiver)
      return res.status(400).json({ message: "receiver not found" });

    const senderInConvo = convo.participants.find(
      (p) => p.userId === sender.userId
    );
    const normalizedSender = senderInConvo || {
      userId: sender.userId,
      role: sender.role,
      fullName: sender.fullName,
      email: sender.email,
      avatarUrl: sender.avatarUrl || "",
    };

    const msg = await Message.create({
      conversationId,
      sender: normalizedSender,
      receiver,
      text,
    });

    convo.lastMessage = {
      text,
      senderId: sender.userId,
      createdAt: msg.createdAt,
    };
    await convo.save();

    const io = req.app.get("io");

    io.to(`${conversationId}`).emit("message:new", {
      conversationId,
      message: msg,
    });

    io.to(`user:${receiver.userId}`).emit(
      "conversation:updated",
      viewFor(convo, receiver.userId)
    );
    io.to(`user:${sender.userId}`).emit(
      "conversation:updated",
      viewFor(convo, sender.userId)
    );

    return res.status(201).json(msg);
  } catch (e) {
    next(e);
  }
});

export default router;
