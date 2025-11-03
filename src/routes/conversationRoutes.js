import express from "express";
import { Conversation } from "../models/Conversation.js";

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

router.post("/", async (req, res, next) => {
  try {
    const { customer, cameraman } = req.body;
    if (!customer || !cameraman)
      return res
        .status(400)
        .json({ message: "customer and cameraman required" });

    const existing = await Conversation.findOne({
      $and: [
        { "participants.userId": customer.userId },
        { "participants.userId": cameraman.userId },
      ],
    });

    const io = req.app.get("io");

    if (existing) {
      io.to(`user:${customer.userId}`).emit(
        "conversation:new",
        viewFor(existing, customer.userId)
      );
      io.to(`user:${cameraman.userId}`).emit(
        "conversation:new",
        viewFor(existing, cameraman.userId)
      );
      return res.json(existing);
    }

    const convo = await Conversation.create({
      participants: [
        {
          userId: customer.userId,
          role: "customer",
          fullName: customer.fullName,
          email: customer.email,
          avatarUrl: customer.avatarUrl || "",
        },
        {
          userId: cameraman.userId,
          role: "cameraman",
          fullName: cameraman.fullName,
          email: cameraman.email,
          avatarUrl: cameraman.avatarUrl || "",
        },
      ],
    });

    io.to(`user:${customer.userId}`).emit(
      "conversation:new",
      viewFor(convo, customer.userId)
    );
    io.to(`user:${cameraman.userId}`).emit(
      "conversation:new",
      viewFor(convo, cameraman.userId)
    );

    return res.status(201).json(convo);
  } catch (e) {
    next(e);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ message: "userId required" });
    const convos = await Conversation.find({
      "participants.userId": userId,
    }).sort({ updatedAt: -1 });
    const mapped = convos.map((c) => viewFor(c, userId));
    res.json(mapped);
  } catch (e) {
    next(e);
  }
});

export default router;
