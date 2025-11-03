import dotenv from "dotenv";
import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";
import { connectDB } from "./config/db.js";
import conversationRoutes from "./routes/conversationRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import { initSocket } from "./socket.js";

dotenv.config();

const app = express();
app.use(express.json());

const allowed = (process.env.CORS_ORIGINS || "").split(",").filter(Boolean);
app.use(cors({ origin: allowed, credentials: false }));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: allowed } });
app.set("io", io);
initSocket(io);

app.get("/health", (req, res) => res.json({ ok: true }));
app.use("/api/conversations", conversationRoutes);
app.use("/api/messages", messageRoutes);

app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ message: err.message || "Server error" });
});

const port = process.env.PORT || 8080;

connectDB(process.env.MONGO_URI).then(() => {
  server.listen(port, () => {});
});
