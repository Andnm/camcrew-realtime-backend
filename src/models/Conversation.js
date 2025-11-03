import mongoose from "mongoose";

const ParticipantSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    role: { type: String, enum: ["customer", "cameraman"], required: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    avatarUrl: { type: String, default: "" },
  },
  { _id: false }
);

const LastMessageSchema = new mongoose.Schema(
  {
    text: String,
    senderId: String,
    createdAt: Date,
  },
  { _id: false }
);

const ConversationSchema = new mongoose.Schema(
  {
    participants: {
      type: [ParticipantSchema],
      validate: (v) => v.length === 2,
    },
    lastMessage: { type: LastMessageSchema },
  },
  { timestamps: true }
);

ConversationSchema.index({ "participants.userId": 1 });
ConversationSchema.index({ updatedAt: -1 });

export const Conversation = mongoose.model("Conversation", ConversationSchema);
