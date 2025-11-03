import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true,
    },
    sender: {
      userId: { type: String, required: true },
      role: { type: String, enum: ["customer", "cameraman"], required: true },
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      avatarUrl: { type: String, default: "" },
    },
    receiver: {
      userId: { type: String, required: true },
      role: { type: String, enum: ["customer", "cameraman"], required: true },
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      avatarUrl: { type: String, default: "" },
    },
    text: { type: String, required: true },
  },
  { timestamps: true }
);

MessageSchema.index({ createdAt: 1 });

export const Message = mongoose.model("Message", MessageSchema);
