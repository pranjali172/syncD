require("dotenv").config();
const express = require("express");
const http = require("http");
const mongoose = require("mongoose");
const cors = require("cors");
const { Server } = require("socket.io");
const Y = require("yjs");

// Express setup
const app = express();
app.use(express.json());
app.use(cors());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err));

// Simple Room model
const RoomSchema = new mongoose.Schema({
  name: String,
  createdAt: { type: Date, default: Date.now }
});
const Room = mongoose.model("Room", RoomSchema);

// POST /api/rooms — create a room
app.post("/api/rooms", async (req, res) => {
  try {
    const { name } = req.body;

    // 1. Check if a room with this name already exists
    const existing = await Room.findOne({ name });

    if (existing) {
      // Return the existing room instead of creating a new one
      return res.json({ success: true, room: existing });
    }

    // 2. Create a new room only if none exists
    const room = await Room.create({ name });
    res.json({ success: true, room });

  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create HTTP + WebSocket server
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

// Yjs document store (in-memory)
const docs = new Map();

// Socket.io handlers
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("join-room", (roomId) => {
    socket.join(roomId);
    console.log(`Socket ${socket.id} joined room ${roomId}`);

    if (!docs.has(roomId)) {
      docs.set(roomId, new Y.Doc());
    }
  });

  socket.on("yjs-update", ({ roomId, update }) => {
    const doc = docs.get(roomId);
    if (!doc) return;

    Y.applyUpdate(doc, update);
    socket.to(roomId).emit("yjs-update", update);
  });

  socket.on("run-code", ({ roomId, code }) => {
    console.log(`Run code request from room ${roomId}`);

    // Placeholder — replace with Dockerode execution later
    const output = `Executed code:\n${code}`;

    io.to(roomId).emit("run-output", output);
  });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));